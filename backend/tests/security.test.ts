/**
 * Phase 4 security regression tests:
 * password DoS cap, CORS rejection, rate-limit 429 shape, SQLi literal
 * storage, security headers, ownership 404 sweep.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";
import { makeTestApp, registerUser } from "./helpers";

describe("security hardening", () => {
  beforeEach(() => vi.useFakeTimers({ shouldAdvanceTime: true }));
  afterEach(() => vi.useRealTimers());

  it("rejects oversized passwords before hashing (scrypt DoS guard)", async () => {
    const { app } = makeTestApp();
    const res = await request(app).post("/api/v1/auth/register").send({
      email: "huge-pw@example.com",
      password: "A1!" + "x".repeat(200),
      displayName: "Probe",
    });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("validation_error");
    expect(JSON.stringify(res.body.error)).toContain("128");
  });

  it("rejects oversized passwords at login too", async () => {
    const { app } = makeTestApp();
    const res = await request(app).post("/api/v1/auth/login").send({
      email: "x@example.com",
      password: "y".repeat(500),
    });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("validation_error");
  });

  it("rejects disallowed cross-origin requests with 403 JSON", async () => {
    const { app } = makeTestApp();
    const res = await request(app)
      .get("/api/v1/health")
      .set("Origin", "https://evil.example")
      .expect(403);
    expect(res.body.error.code).toBe("forbidden");
    expect(res.headers["access-control-allow-origin"]).toBeUndefined();
  });

  it("allows configured origins through CORS", async () => {
    const { app } = makeTestApp({ corsOrigins: ["https://app.example"] });
    const res = await request(app)
      .get("/api/v1/health")
      .set("Origin", "https://app.example");
    expect(res.status).toBe(200);
    expect(res.headers["access-control-allow-origin"]).toBe("https://app.example");
  });

  it("returns 429 with error envelope when the general limiter trips", async () => {
    const { app } = makeTestApp({
      rateLimit: { windowMs: 60_000, max: 3 },
    });
    let last: request.Response | undefined;
    for (let i = 0; i < 6; i++) {
      last = await request(app).get("/api/v1/health");
      if (last.status === 429) break;
    }
    expect(last?.status).toBe(429);
    expect(last?.body.error.code).toBe("rate_limited");
    expect(last?.headers["retry-after"]).toBeDefined();
  });

  it("stores SQL/HTML payloads literally — no execution, no bypass", async () => {
    const { app } = makeTestApp();
    const user = await registerUser(app);

    const evil = `'; DROP TABLE boards; --<script>alert(1)</script>`;
    const board = await request(app)
      .post("/api/v1/communication/boards")
      .set("Authorization", `Bearer ${user.token}`)
      .send({ title: evil, description: `"><img src=x onerror=alert(1)>` })
      .expect(201);
    expect(board.body.data.title).toBe(evil); // stored verbatim

    const list = await request(app)
      .get("/api/v1/communication/boards")
      .set("Authorization", `Bearer ${user.token}`)
      .expect(200);
    expect(list.body.data[0].title).toBe(evil);

    const login = await request(app)
      .post("/api/v1/auth/login")
      .send({ email: "sqli@example.com' OR '1'='1", password: "Secret123!" });
    expect(login.status).toBe(401); // no auth bypass
  });

  it("sends security headers and hides the framework", async () => {
    const { app } = makeTestApp();
    const res = await request(app).get("/api/v1/health").expect(200);
    expect(res.headers["x-content-type-options"]).toBe("nosniff");
    expect(res.headers["x-frame-options"]).toBe("DENY");
    expect(res.headers["content-security-policy"]).toBeDefined();
    expect(res.headers["x-powered-by"]).toBeUndefined();
  });

  it("answers foreign-resource access with 404 — never 500", async () => {
    const { app } = makeTestApp();
    const owner = await registerUser(app);
    const attacker = await registerUser(app);

    const board = await request(app)
      .post("/api/v1/communication/boards")
      .set("Authorization", `Bearer ${owner.token}`)
      .send({ title: "Mine" })
      .expect(201);
    const id = board.body.data.id as string;

    const sweeps: Array<[string, () => Promise<request.Response>]> = [
      ["GET", () => request(app).get(`/api/v1/communication/boards/${id}`).set("Authorization", `Bearer ${attacker.token}`)],
      [
        "PATCH",
        () =>
          request(app)
            .patch(`/api/v1/communication/boards/${id}`)
            .set("Authorization", `Bearer ${attacker.token}`)
            .send({ title: "x" }),
      ],
      [
        "DELETE",
        () =>
          request(app)
            .delete(`/api/v1/communication/boards/${id}`)
            .set("Authorization", `Bearer ${attacker.token}`),
      ],
    ];
    for (const [label, run] of sweeps) {
      const res = await run();
      expect(res.status, `${label} /boards/${id}`).toBe(404);
      expect(res.status).toBeLessThan(500);
    }
  });
});
