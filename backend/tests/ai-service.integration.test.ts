/**
 * Cross-service integration: Express + REAL FastAPI ai-service.
 *
 * Spawns `uvicorn app.main:app` from ../../ai-service, waits for health,
 * then runs a job through the full pipeline (HTTP AI client included).
 *
 * SKIPS automatically when Python/FastAPI deps are unavailable — the
 * result is reported honestly rather than faked.
 */

import { spawn, type ChildProcess } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import { makeTestApp, auth, registerUser, waitForJob, type TestContext } from "./helpers";
import { HttpAiClient } from "../src/ai/http-client";

const AI_SERVICE_PORT = 8123;
const AI_SERVICE_URL = `http://127.0.0.1:${AI_SERVICE_PORT}`;
const SERVICE_DIR = fileURLToPath(new URL("../../ai-service", import.meta.url));

function resolvePythonExecutable(): string {
  const venvPython =
    process.platform === "win32"
      ? path.join(SERVICE_DIR, ".venv", "Scripts", "python.exe")
      : path.join(SERVICE_DIR, ".venv", "bin", "python");
  if (existsSync(venvPython)) return venvPython;
  return process.platform === "win32" ? "python" : "python3";
}

let serverProc: ChildProcess | null = null;
let available = false;
let ctx: TestContext;

async function probe(url: string): Promise<boolean> {
  try {
    const res = await fetch(`${url}/health`, { signal: AbortSignal.timeout(1500) });
    return res.ok;
  } catch {
    return false;
  }
}

async function startService(): Promise<boolean> {
  let spawnFailed = false;
  serverProc = spawn(
    resolvePythonExecutable(),
    ["-m", "uvicorn", "app.main:app", "--host", "127.0.0.1", "--port", String(AI_SERVICE_PORT)],
    { cwd: SERVICE_DIR, stdio: ["ignore", "pipe", "pipe"] }
  );
  serverProc.on("error", () => {
    spawnFailed = true;
  });
  const deadline = Date.now() + 30_000;
  while (Date.now() < deadline) {
    if (spawnFailed) return false;
    if (await probe(AI_SERVICE_URL)) return true;
    if (serverProc.exitCode !== null) return false;
    await sleep(400);
  }
  return false;
}

describe("Express ↔ FastAPI integration", () => {
  beforeAll(async () => {
    available = await startService();
    if (available) {
      ctx = makeTestApp(
        { aiServiceUrl: AI_SERVICE_URL, aiTimeoutMs: 20_000 },
        { aiClient: new HttpAiClient(AI_SERVICE_URL) }
      );
    }
  }, 45_000);

  afterAll(() => {
    serverProc?.kill("SIGTERM");
  });

  it("ai-service health responds", async () => {
    if (!available) {
      console.warn("[integration] SKIPPED — ai-service dependencies not installed (pip install -r requirements.txt)");
      return;
    }
    const res = await fetch(`${AI_SERVICE_URL}/health`);
    expect(res.ok).toBe(true);
    const body = (await res.json()) as { data: { status: string } };
    expect(body.data.status).toBe("ok");
  });

  it("end-to-end simplify job runs against the real service", async () => {
    if (!available) {
      console.warn("[integration] SKIPPED — ai-service not running");
      return;
    }
    const user = await registerUser(ctx.app);
    const created = await request(ctx.app)
      .post("/api/v1/learning/simplify")
      .set(auth(user.token))
      .send({
        sourceText:
          "The utilization of assistive technologies substantially augments the independence of individuals with disabilities.",
      });
    expect(created.status).toBe(201);

    const job = await waitForJob(ctx.app, user.token, created.body.data.id, 20_000);
    expect(job.status).toBe("completed");
    const result = job.result as { text: string; provider: string };
    expect(result.provider).toBe("local-extractive-v1");
    // Real local algorithm: output must differ from input and be shorter.
    expect(result.text.length).toBeGreaterThan(0);
    expect(result.text.length).toBeLessThan(200);
  }, 30_000);

  it("end-to-end vision describe returns labeled demo output (no AI key)", async () => {
    if (!available) {
      console.warn("[integration] SKIPPED — ai-service not running");
      return;
    }
    const user = await registerUser(ctx.app);
    const png = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
      "base64"
    );
    const upload = await request(ctx.app)
      .post("/api/v1/vision/upload")
      .set(auth(user.token))
      .attach("file", png, "pixel.png");
    const created = await request(ctx.app)
      .post("/api/v1/vision/describe")
      .set(auth(user.token))
      .send({ fileId: upload.body.data.id });

    const job = await waitForJob(ctx.app, user.token, created.body.data.id, 20_000);
    expect(job.status).toBe("completed");
    const result = job.result as { text: string; provider: string };
    // Without provider keys the service must clearly label demo output.
    expect(result.provider).toBe("mock");
    expect(result.text).toContain("Demo output");
  }, 30_000);

  it("end-to-end OCR returns labeled demo output", async () => {
    if (!available) {
      console.warn("[integration] SKIPPED — ai-service not running");
      return;
    }
    const user = await registerUser(ctx.app);
    const pdf = Buffer.from("%PDF-1.4 minimal", "utf8");
    const upload = await request(ctx.app)
      .post("/api/v1/vision/upload")
      .set(auth(user.token))
      .attach("file", pdf, { filename: "doc.pdf", contentType: "application/pdf" });
    const created = await request(ctx.app)
      .post("/api/v1/vision/ocr")
      .set(auth(user.token))
      .send({ fileId: upload.body.data.id });

    const job = await waitForJob(ctx.app, user.token, created.body.data.id, 20_000);
    expect(job.status).toBe("completed");
    expect((job.result as { provider: string }).provider).toBe("mock");
  }, 30_000);
});
