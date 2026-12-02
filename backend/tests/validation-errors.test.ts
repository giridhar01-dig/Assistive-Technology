/**
 * Request validation, file validation, error envelope, CORS,
 * malformed JSON, unknown routes, health endpoint.
 */

import { beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import {
  auth,
  makeTestApp,
  registerUser,
  type TestContext,
  type TestUser,
} from "./helpers";

describe("validation & errors", () => {
  let ctx: TestContext;
  let user: TestUser;

  beforeEach(async () => {
    ctx = makeTestApp();
    user = await registerUser(ctx.app);
  });

  it("unknown API route → 404 JSON envelope", async () => {
    const res = await request(ctx.app).get("/api/v1/does-not-exist");
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe("not_found");
    expect(res.body.data).toBeUndefined();
  });

  it("malformed JSON body → 400 invalid_json", async () => {
    const res = await request(ctx.app)
      .post("/api/v1/communication/boards")
      .set(auth(user.token))
      .set("content-type", "application/json")
      .send('{"title": ');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("invalid_json");
  });

  it("success envelope is always { data }", async () => {
    const res = await request(ctx.app)
      .get("/api/v1/users/me")
      .set(auth(user.token));
    expect(res.status).toBe(200);
    expect(Object.keys(res.body)).toEqual(["data"]);
  });

  it("error envelope is { error: { code, message } }", async () => {
    const res = await request(ctx.app).get("/api/v1/users/me");
    expect(Object.keys(res.body)).toEqual(["error"]);
    expect(typeof res.body.error.code).toBe("string");
    expect(typeof res.body.error.message).toBe("string");
    expect(res.body.error.stack).toBeUndefined();
  });

  it("unexpected internal errors → generic 500, no stack/secrets leaked", async () => {
    // Break the repository to force a non-ApiError through the handler.
    const users = ctx.repos.users as unknown as {
      findById: (id: string) => Promise<null>;
    };
    const original = users.findById;
    users.findById = async () => {
      throw new Error("db exploded: secret=super-secret-value");
    };
    try {
      const res = await request(ctx.app)
        .get("/api/v1/users/me")
        .set(auth(user.token));
      expect(res.status).toBe(500);
      expect(res.body.error.code).toBe("internal_error");
      expect(res.body.error.message).toBe(
        "An unexpected internal error occurred"
      );
      const raw = JSON.stringify(res.body);
      expect(raw).not.toContain("super-secret-value");
      expect(raw).not.toContain("at ");
      expect(res.body.error.stack).toBeUndefined();
    } finally {
      users.findById = original;
    }
  });

  it("404 for unknown job ids stays structured", async () => {
    const res = await request(ctx.app)
      .get("/api/v1/jobs/job_does_not_exist")
      .set(auth(user.token));
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe("job_not_found");
    expect(res.body.error.stack).toBeUndefined();
  });

  describe("file uploads", () => {
    it("rejects wrong file type (415)", async () => {
      const res = await request(ctx.app)
        .post("/api/v1/vision/upload")
        .set(auth(user.token))
        .attach("file", Buffer.from("%PDF-1.4 fake"), {
          filename: "doc.pdf",
          contentType: "application/pdf",
        });
      // pdf is allowed for vision (document) — use an executable instead:
      if (res.status === 201) {
        const bad = await request(ctx.app)
          .post("/api/v1/vision/upload")
          .set(auth(user.token))
          .attach("file", Buffer.from("MZbinary"), {
            filename: "evil.exe",
            contentType: "application/x-msdownload",
          });
        expect(bad.status).toBe(415);
        expect(bad.body.error.code).toBe("unsupported_file_type");
      } else {
        expect(res.status).toBe(415);
      }
    });

    it("rejects image upload with image mime but audio route", async () => {
      const png = Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
        "base64"
      );
      const res = await request(ctx.app)
        .post("/api/v1/hearing/upload")
        .set(auth(user.token))
        .attach("file", png, { filename: "img.png", contentType: "image/png" });
      expect(res.status).toBe(415);
      expect(res.body.error.code).toBe("unsupported_file_type");
    });

    it("rejects oversized file (413)", async () => {
      const big = Buffer.alloc(11 * 1024 * 1024, 0x41); // 11 MB > 10 MB image limit
      const res = await request(ctx.app)
        .post("/api/v1/vision/upload")
        .set(auth(user.token))
        .attach("file", big, { filename: "huge.png", contentType: "image/png" });
      expect(res.status).toBe(413);
      expect(res.body.error.code).toBe("file_too_large");
    });

    it("rejects missing file (400)", async () => {
      const res = await request(ctx.app)
        .post("/api/v1/vision/upload")
        .set(auth(user.token));
      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe("missing_file");
    });

    it("accepts a valid image and returns metadata", async () => {
      const png = Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
        "base64"
      );
      const res = await request(ctx.app)
        .post("/api/v1/vision/upload")
        .set(auth(user.token))
        .attach("file", png, { filename: "ok.png", contentType: "image/png" });
      expect(res.status).toBe(201);
      expect(res.body.data.originalName).toBe("ok.png");
      expect(res.body.data.userId).toBe(user.id);
      expect(res.body.data.processingStatus).toBe("pending");
      expect(res.body.data.storagePath).not.toContain("tmp");
    });
  });

  describe("CORS", () => {
    it("allows configured origins", async () => {
      const res = await request(ctx.app)
        .get("/api/v1/health")
        .set("Origin", "http://localhost:3000");
      expect(res.status).toBe(200);
      expect(res.headers["access-control-allow-origin"]).toBe("http://localhost:3000");
    });

    it("blocks unknown origins", async () => {
      const res = await request(ctx.app)
        .get("/api/v1/health")
        .set("Origin", "https://evil.example");
      // CORS middleware rejects with an error → 500 envelope from error handler
      // (browser blocks the response regardless; the point is no allow header).
      expect(res.headers["access-control-allow-origin"]).toBeUndefined();
    });
  });

  it("health endpoint reports auth provider (public)", async () => {
    const res = await request(ctx.app).get("/api/v1/health");
    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe("ok");
    expect(res.body.data.authProvider).toBe("local");
  });

  it("helmet security headers present", async () => {
    const res = await request(ctx.app).get("/api/v1/health");
    expect(res.headers["x-content-type-options"]).toBe("nosniff");
    expect(res.headers["x-powered-by"]).toBeUndefined();
  });
});
