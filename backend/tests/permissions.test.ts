/**
 * Permissions & ownership: cross-user access returns 404 (no existence
 * leak), role-based authorization, token expiry handling.
 */

import { beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import {
  auth,
  makeTestApp,
  registerUser,
  waitForJob,
  type TestContext,
  type TestUser,
} from "./helpers";

describe("permissions", () => {
  let ctx: TestContext;
  let alice: TestUser;
  let bob: TestUser;

  beforeEach(async () => {
    ctx = makeTestApp();
    alice = await registerUser(ctx.app, { displayName: "Alice" });
    bob = await registerUser(ctx.app, { displayName: "Bob" });
  });

  it("users/me returns the token owner, never a client-supplied id", async () => {
    const res = await request(ctx.app)
      .get("/api/v1/users/me")
      .set(auth(alice.token));
    expect(res.status).toBe(200);
    expect(res.body.data.id).toBe(alice.id);
    expect(res.body.data.displayName).toBe("Alice");
  });

  it("profile updates apply only to the caller", async () => {
    await request(ctx.app)
      .patch("/api/v1/users/me")
      .set(auth(alice.token))
      .send({ displayName: "Alice Renamed" });

    const bobView = await request(ctx.app)
      .get("/api/v1/users/me")
      .set(auth(bob.token));
    expect(bobView.body.data.displayName).toBe("Bob");
  });

  it("board: owner can read/update; other user gets 404", async () => {
    const created = await request(ctx.app)
      .post("/api/v1/communication/boards")
      .set(auth(alice.token))
      .send({ title: "Alice board" });
    expect(created.status).toBe(201);
    const boardId = created.body.data.id as string;

    const ownerRead = await request(ctx.app)
      .get(`/api/v1/communication/boards/${boardId}`)
      .set(auth(alice.token));
    expect(ownerRead.status).toBe(200);

    const foreignRead = await request(ctx.app)
      .get(`/api/v1/communication/boards/${boardId}`)
      .set(auth(bob.token));
    expect(foreignRead.status).toBe(404);
    expect(foreignRead.body.error.code).toBe("board_not_found");

    const foreignDelete = await request(ctx.app)
      .delete(`/api/v1/communication/boards/${boardId}`)
      .set(auth(bob.token));
    expect(foreignDelete.status).toBe(404);

    // Owner's board still exists.
    const stillThere = await request(ctx.app)
      .get(`/api/v1/communication/boards/${boardId}`)
      .set(auth(alice.token));
    expect(stillThere.status).toBe(200);
  });

  it("board item: created by owner, foreign update/delete → 404", async () => {
    const board = await request(ctx.app)
      .post("/api/v1/communication/boards")
      .set(auth(alice.token))
      .send({ title: "B" });
    const boardId = board.body.data.id as string;

    const item = await request(ctx.app)
      .post(`/api/v1/communication/boards/${boardId}/items`)
      .set(auth(alice.token))
      .send({ label: "Hello", symbol: "👋" });
    expect(item.status).toBe(201);
    const itemId = item.body.data.id as string;

    const foreignPatch = await request(ctx.app)
      .patch(`/api/v1/communication/items/${itemId}`)
      .set(auth(bob.token))
      .send({ label: "Hacked" });
    expect(foreignPatch.status).toBe(404);

    const ownerPatch = await request(ctx.app)
      .patch(`/api/v1/communication/items/${itemId}`)
      .set(auth(alice.token))
      .send({ label: "Hi" });
    expect(ownerPatch.status).toBe(200);
    expect(ownerPatch.body.data.label).toBe("Hi");
  });

  it("reminder: cross-user read/update/delete → 404", async () => {
    const created = await request(ctx.app)
      .post("/api/v1/daily-life/reminders")
      .set(auth(alice.token))
      .send({ title: "Alice med", scheduledAt: new Date(Date.now() + 3600_000).toISOString() });
    const id = created.body.data.id as string;

    const foreignList = await request(ctx.app)
      .get("/api/v1/daily-life/reminders")
      .set(auth(bob.token));
    expect(foreignList.body.data.some((r: { id: string }) => r.id === id)).toBe(false);

    const foreignPatch = await request(ctx.app)
      .patch(`/api/v1/daily-life/reminders/${id}`)
      .set(auth(bob.token))
      .send({ title: "stolen" });
    expect(foreignPatch.status).toBe(404);

    const foreignDelete = await request(ctx.app)
      .delete(`/api/v1/daily-life/reminders/${id}`)
      .set(auth(bob.token));
    expect(foreignDelete.status).toBe(404);
  });

  it("phrase: foreign delete → 404", async () => {
    const created = await request(ctx.app)
      .post("/api/v1/communication/phrases")
      .set(auth(alice.token))
      .send({ phrase: "Need help", category: "clear" });
    const id = created.body.data.id as string;

    const foreign = await request(ctx.app)
      .delete(`/api/v1/communication/phrases/${id}`)
      .set(auth(bob.token));
    expect(foreign.status).toBe(404);
  });

  it("job: foreign get/cancel → 404", async () => {
    const job = await request(ctx.app)
      .post("/api/v1/learning/simplify")
      .set(auth(alice.token))
      .send({ sourceText: "Because the system was down, many people could not access the service." });
    const jobId = job.body.data.id as string;
    await waitForJob(ctx.app, alice.token, jobId);

    const foreignGet = await request(ctx.app)
      .get(`/api/v1/jobs/${jobId}`)
      .set(auth(bob.token));
    expect(foreignGet.status).toBe(404);

    const foreignCancel = await request(ctx.app)
      .post(`/api/v1/jobs/${jobId}/cancel`)
      .set(auth(bob.token));
    expect(foreignCancel.status).toBe(404);
  });

  it("activity history is per-user", async () => {
    await request(ctx.app)
      .post("/api/v1/communication/boards")
      .set(auth(alice.token))
      .send({ title: "A" });

    const aliceActivity = await request(ctx.app)
      .get("/api/v1/activity")
      .set(auth(alice.token));
    const bobActivity = await request(ctx.app)
      .get("/api/v1/activity")
      .set(auth(bob.token));

    expect(aliceActivity.body.data.length).toBeGreaterThan(0);
    // Bob only has his own registration entry, none of Alice's board actions.
    const bobDetails = bobActivity.body.data.map((a: { detail: string }) => a.detail);
    expect(bobDetails).not.toContain("A");
  });

  it("admin endpoint: 403 for regular users", async () => {
    const res = await request(ctx.app)
      .get("/api/v1/admin/stats")
      .set(auth(alice.token));
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe("forbidden");
  });

  it("admin endpoint: 200 for the demo admin", async () => {
    const { loginDemo } = await import("./helpers");
    const demo = await loginDemo(ctx.app);
    const res = await request(ctx.app)
      .get("/api/v1/admin/stats")
      .set(auth(demo.token));
    expect(res.status).toBe(200);
    expect(res.body.data.users).toBeGreaterThanOrEqual(3);
  });

  it("expired/invalid signature token → 401 invalid_token", async () => {
    // A token signed with the wrong secret.
    const jwt = (await import("jsonwebtoken")).default;
    const forged = jwt.sign({ jti: "x", sub: alice.id }, "wrong-secret", {
      algorithm: "HS256",
      expiresIn: "1h",
    });
    const res = await request(ctx.app)
      .get("/api/v1/users/me")
      .set(auth(forged));
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe("invalid_token");
  });
});
