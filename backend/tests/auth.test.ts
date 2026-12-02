/**
 * Auth endpoints: register, login, logout, session verification,
 * password recovery, validation errors, rate limiting.
 */

import { beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import {
  auth,
  getAuthService,
  loginDemo,
  makeTestApp,
  registerUser,
  type TestContext,
} from "./helpers";

describe("auth", () => {
  let ctx: TestContext;

  beforeEach(async () => {
    ctx = makeTestApp();
    // Ensure demo user (and its password hash) exists.
    await getAuthService(ctx.app).then((s) => s.ensureSeeded());
  });

  it("registers a new user and returns a session", async () => {
    const res = await request(ctx.app)
      .post("/api/v1/auth/register")
      .send({ displayName: "Ada Lovelace", email: "ada@test.dev", password: "Password123" });

    expect(res.status).toBe(201);
    expect(res.body.data.user.email).toBe("ada@test.dev");
    expect(res.body.data.user.displayName).toBe("Ada Lovelace");
    expect(res.body.data.user.role).toBe("user");
    expect(typeof res.body.data.accessToken).toBe("string");
    expect(new Date(res.body.data.expiresAt).getTime()).toBeGreaterThan(Date.now());
  });

  it("rejects duplicate registration with 409 + field error", async () => {
    await registerUser(ctx.app, { email: "dup@test.dev" });
    const res = await request(ctx.app)
      .post("/api/v1/auth/register")
      .send({ displayName: "Dup", email: "dup@test.dev", password: "Password123" });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("email_taken");
    expect(res.body.error.fields.email).toBeTruthy();
  });

  it("validates registration input (400 with fields)", async () => {
    const res = await request(ctx.app)
      .post("/api/v1/auth/register")
      .send({ displayName: "X", email: "not-an-email", password: "short" });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("validation_error");
    expect(Object.keys(res.body.error.fields).sort()).toEqual([
      "displayName",
      "email",
      "password",
    ]);
  });

  it("logs in with correct credentials", async () => {
    await registerUser(ctx.app, { email: "login@test.dev", password: "Secret123" });
    const res = await request(ctx.app)
      .post("/api/v1/auth/login")
      .send({ email: "login@test.dev", password: "Secret123" });

    expect(res.status).toBe(200);
    expect(res.body.data.user.email).toBe("login@test.dev");
  });

  it("rejects wrong password with 401 (generic message)", async () => {
    await registerUser(ctx.app, { email: "login2@test.dev", password: "Secret123" });
    const res = await request(ctx.app)
      .post("/api/v1/auth/login")
      .send({ email: "login2@test.dev", password: "WrongPass1" });

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe("invalid_credentials");
    expect(res.body.error.message).toBe("Incorrect email or password");
  });

  it("rejects unknown email with the same 401 (no user probing)", async () => {
    const res = await request(ctx.app)
      .post("/api/v1/auth/login")
      .send({ email: "ghost@test.dev", password: "whatever1" });

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe("invalid_credentials");
  });

  it("verifies a session token via GET /auth/session", async () => {
    const user = await registerUser(ctx.app);
    const res = await request(ctx.app)
      .get("/api/v1/auth/session")
      .set(auth(user.token));

    expect(res.status).toBe(200);
    expect(res.body.data.user.id).toBe(user.id);
  });

  it("returns null session without a token", async () => {
    const res = await request(ctx.app).get("/api/v1/auth/session");
    expect(res.status).toBe(200);
    expect(res.body.data).toBeNull();
  });

  it("rejects protected routes without a token (401)", async () => {
    const res = await request(ctx.app).get("/api/v1/users/me");
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe("missing_token");
  });

  it("rejects garbage tokens (401)", async () => {
    const res = await request(ctx.app)
      .get("/api/v1/users/me")
      .set(auth("not.a.jwt"));
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe("invalid_token");
  });

  it("logs out: token becomes invalid for protected routes", async () => {
    const user = await registerUser(ctx.app);

    const out = await request(ctx.app)
      .post("/api/v1/auth/logout")
      .set(auth(user.token));
    expect(out.status).toBe(200);

    const res = await request(ctx.app).get("/api/v1/users/me").set(auth(user.token));
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe("token_revoked");
  });

  it("password recovery returns a neutral message for any valid email", async () => {
    const known = await request(ctx.app)
      .post("/api/v1/auth/password-reset")
      .send({ email: "demo@accessbridge.ai" });
    const unknown = await request(ctx.app)
      .post("/api/v1/auth/password-reset")
      .send({ email: "nobody@test.dev" });

    expect(known.status).toBe(200);
    expect(unknown.status).toBe(200);
    expect(known.body.data.message).toBe(unknown.body.data.message);
  });

  it("validates password-reset email (400)", async () => {
    const res = await request(ctx.app)
      .post("/api/v1/auth/password-reset")
      .send({ email: "nope" });
    expect(res.status).toBe(400);
    expect(res.body.error.fields.email).toBeTruthy();
  });

  it("demo user can log in with documented credentials", async () => {
    const demo = await loginDemo(ctx.app);
    expect(demo.email).toBe("demo@accessbridge.ai");
    expect(demo.id).toBeTruthy();
  });

  it("rate-limits auth endpoints when configured", async () => {
    const limited = makeTestApp({ authRateLimit: { windowMs: 60_000, max: 3 } });
    let lastStatus = 0;
    for (let i = 0; i < 6; i++) {
      const res = await request(limited.app)
        .post("/api/v1/auth/login")
        .send({ email: "x@y.dev", password: "whatever" });
      lastStatus = res.status;
      if (res.status === 429) break;
    }
    expect(lastStatus).toBe(429);
  });
});
