/**
 * AI job lifecycle: pending → processing → completed|failed|cancelled,
 * module-scoped endpoints, result retrieval, simulation failures.
 */

import { beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import {
  auth,
  FakeAiClient,
  makeTestApp,
  registerUser,
  waitForJob,
  type TestContext,
  type TestUser,
} from "./helpers";
import { AiError } from "../src/ai/client";

describe("ai jobs", () => {
  let ctx: TestContext;
  let ai: FakeAiClient;
  let user: TestUser;

  beforeEach(async () => {
    ai = new FakeAiClient();
    ctx = makeTestApp({}, { aiClient: ai });
    user = await registerUser(ctx.app);
  });

  it("simplify: creates pending job then completes with result", async () => {
    const created = await request(ctx.app)
      .post("/api/v1/learning/simplify")
      .set(auth(user.token))
      .send({ sourceText: "The mitochondria is the powerhouse of the cell." });

    expect(created.status).toBe(201);
    expect(created.body.data.status).toBe("pending");
    expect(created.body.data.module).toBe("learning");
    expect(created.body.data.taskType).toBe("simplify");

    const job = await waitForJob(ctx.app, user.token, created.body.data.id);
    expect(job.status).toBe("completed");
    expect((job.result as { text: string }).text).toContain("fake result");
    expect((job.result as { provider: string }).provider).toBe("fake-ai");
    expect(job.completedAt).toBeTruthy();
  });

  it("summarize: completes and is retrievable via module + generic routes", async () => {
    const created = await request(ctx.app)
      .post("/api/v1/learning/summarize")
      .set(auth(user.token))
      .send({ sourceText: "A long article about accessibility testing." });
    const id = created.body.data.id as string;
    const job = await waitForJob(ctx.app, user.token, id);
    expect(job.status).toBe("completed");

    const viaModule = await request(ctx.app)
      .get(`/api/v1/learning/jobs/${id}`)
      .set(auth(user.token));
    expect(viaModule.status).toBe(200);
    expect(viaModule.body.data.id).toBe(id);

    const list = await request(ctx.app)
      .get("/api/v1/learning/jobs")
      .set(auth(user.token));
    expect(list.status).toBe(200);
    expect(list.body.data.length).toBeGreaterThanOrEqual(1);
  });

  it("vision describe (file-based): passes file to AI client", async () => {
    // Upload a tiny valid PNG (1x1).
    const png = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
      "base64"
    );
    const upload = await request(ctx.app)
      .post("/api/v1/vision/upload")
      .set(auth(user.token))
      .attach("file", png, "pixel.png");
    expect(upload.status).toBe(201);
    const fileId = upload.body.data.id as string;

    const created = await request(ctx.app)
      .post("/api/v1/vision/describe")
      .set(auth(user.token))
      .send({ fileId });
    expect(created.status).toBe(201);

    const job = await waitForJob(ctx.app, user.token, created.body.data.id);
    expect(job.status).toBe("completed");

    // The AI client received the file metadata.
    const call = ai.calls.at(-1)!;
    expect(call.task).toBe("describe");
    expect(call.file?.originalName).toBe("pixel.png");
  });

  it("vision describe: foreign fileId → 404", async () => {
    const png = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
      "base64"
    );
    const upload = await request(ctx.app)
      .post("/api/v1/vision/upload")
      .set(auth(user.token))
      .attach("file", png, "pixel.png");
    const fileId = upload.body.data.id as string;

    const other = await registerUser(ctx.app);
    const res = await request(ctx.app)
      .post("/api/v1/vision/describe")
      .set(auth(other.token))
      .send({ fileId });
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe("file_not_found");
  });

  it("hearing transcribe: completes with transcript", async () => {
    const wav = Buffer.from("RIFF", "utf8"); // placeholder bytes; type check passes via mimetype
    const upload = await request(ctx.app)
      .post("/api/v1/hearing/upload")
      .set(auth(user.token))
      .attach("file", wav, { filename: "clip.wav", contentType: "audio/wav" });
    expect(upload.status).toBe(201);

    const created = await request(ctx.app)
      .post("/api/v1/hearing/transcribe")
      .set(auth(user.token))
      .send({ fileId: upload.body.data.id });
    expect(created.status).toBe(201);

    const job = await waitForJob(ctx.app, user.token, created.body.data.id);
    expect(job.status).toBe("completed");
    expect((job.result as { text: string }).text).toContain("transcribe");
  });

  it("simulateFailure → job fails with ai_provider_error", async () => {
    ai.failure = new AiError("ai_provider_error", "provider exploded");
    const created = await request(ctx.app)
      .post("/api/v1/learning/simplify")
      .set(auth(user.token))
      .send({ sourceText: "some text", simulateFailure: true });

    const job = await waitForJob(ctx.app, user.token, created.body.data.id);
    expect(job.status).toBe("failed");
    expect(job.errorCode).toBe("ai_provider_error");
    expect(job.result).toBeNull();
  });

  it("unexpected AI failure → failed job with stable error code", async () => {
    ai.failure = new AiError("ai_timeout", "too slow");
    const created = await request(ctx.app)
      .post("/api/v1/learning/summarize")
      .set(auth(user.token))
      .send({ sourceText: "text" });

    const job = await waitForJob(ctx.app, user.token, created.body.data.id);
    expect(job.status).toBe("failed");
    expect(job.errorCode).toBe("ai_timeout");
  });

  it("cancel: pending/processing job → cancelled; terminal states reject", async () => {
    ai.delayMs = 300; // keep it processing while we cancel
    const created = await request(ctx.app)
      .post("/api/v1/learning/simplify")
      .set(auth(user.token))
      .send({ sourceText: "slow job" });
    const id = created.body.data.id as string;

    const cancelled = await request(ctx.app)
      .post(`/api/v1/jobs/${id}/cancel`)
      .set(auth(user.token));
    expect(cancelled.status).toBe(200);
    expect(cancelled.body.data.status).toBe("cancelled");

    // Wait for the slow AI call to finish; status must stay cancelled.
    await new Promise((r) => setTimeout(r, 400));
    const after = await request(ctx.app)
      .get(`/api/v1/jobs/${id}`)
      .set(auth(user.token));
    expect(after.body.data.status).toBe("cancelled");
    expect(after.body.data.result).toBeNull();

    // Cancelling again → 409.
    const again = await request(ctx.app)
      .post(`/api/v1/jobs/${id}/cancel`)
      .set(auth(user.token));
    expect(again.status).toBe(409);
    expect(again.body.error.code).toBe("invalid_state");
  });

  it("cancel completed job → 409", async () => {
    const created = await request(ctx.app)
      .post("/api/v1/learning/simplify")
      .set(auth(user.token))
      .send({ sourceText: "quick" });
    await waitForJob(ctx.app, user.token, created.body.data.id);

    const res = await request(ctx.app)
      .post(`/api/v1/jobs/${created.body.data.id}/cancel`)
      .set(auth(user.token));
    expect(res.status).toBe(409);
  });

  it("vision jobs list is scoped to vision module", async () => {
    await request(ctx.app)
      .post("/api/v1/learning/simplify")
      .set(auth(user.token))
      .send({ sourceText: "x" });
    const png = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
      "base64"
    );
    const upload = await request(ctx.app)
      .post("/api/v1/vision/upload")
      .set(auth(user.token))
      .attach("file", png, "p.png");
    const visionJob = await request(ctx.app)
      .post("/api/v1/vision/ocr")
      .set(auth(user.token))
      .send({ fileId: upload.body.data.id });
    await waitForJob(ctx.app, user.token, visionJob.body.data.id);

    const visionList = await request(ctx.app)
      .get("/api/v1/vision/jobs")
      .set(auth(user.token));
    expect(visionList.body.data.every((j: { module: string }) => j.module === "vision")).toBe(true);
    expect(visionList.body.data.length).toBe(1);
  });
});
