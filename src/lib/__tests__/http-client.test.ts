/**
 * HTTP client unit tests (fetch mocked).
 *
 * Verifies the Phase 2 client contract: envelope parsing, ApiFailure
 * mapping, session persistence/expiry, 401 handling and endpoint
 * routing — without needing a running server.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiFailure } from "@/lib/api/errors";

const BASE = "http://api.test/api/v1";

function jsonResponse(data: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => ({ data }),
  } as Response;
}

function errorResponse(status: number, code: string, message: string, fields?: Record<string, string>): Response {
  return {
    ok: false,
    status,
    json: async () => ({ error: { code, message, ...(fields ? { fields } : {}) } }),
  } as Response;
}

async function loadClient() {
  vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test");
  return (await import("@/lib/api/http-client")).default;
}

describe("http-client", () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    window.localStorage.clear();
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("login stores the session and getSession returns it", async () => {
    const client = await loadClient();
    const session = {
      user: {
        id: "u1",
        email: "a@b.dev",
        displayName: "A",
        preferredLocale: "en",
        role: "user",
        onboarded: false,
        createdAt: "2026-01-01T00:00:00.000Z",
        updatedAt: "2026-01-01T00:00:00.000Z",
      },
      accessToken: "tok-123",
      expiresAt: new Date(Date.now() + 60_000).toISOString(),
    };
    fetchMock.mockResolvedValueOnce(jsonResponse(session));

    const result = await client.auth.login({ email: "a@b.dev", password: "x" });
    expect(result.accessToken).toBe("tok-123");

    expect(fetchMock).toHaveBeenCalledWith(
      `${BASE}/auth/login`,
      expect.objectContaining({ method: "POST" })
    );
    expect(client.auth.getSession()?.user.id).toBe("u1");
  });

  it("expired stored session → getSession returns null and clears storage", async () => {
    const client = await loadClient();
    window.localStorage.setItem(
      "accessbridge:http-session",
      JSON.stringify({
        user: { id: "u1" },
        accessToken: "old",
        expiresAt: new Date(Date.now() - 1000).toISOString(),
      })
    );
    expect(client.auth.getSession()).toBeNull();
    expect(window.localStorage.getItem("accessbridge:http-session")).toBeNull();
  });

  it("protected requests send the bearer token", async () => {
    const client = await loadClient();
    window.localStorage.setItem(
      "accessbridge:http-session",
      JSON.stringify({
        user: { id: "u1" },
        accessToken: "tok-abc",
        expiresAt: new Date(Date.now() + 60_000).toISOString(),
      })
    );
    fetchMock.mockResolvedValueOnce(jsonResponse({ id: "u1" }));

    await client.profile.get();
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect((init.headers as Record<string, string>).Authorization).toBe("Bearer tok-abc");
  });

  it("maps validation errors to ApiFailure with fields (mock vocabulary)", async () => {
    const client = await loadClient();
    fetchMock.mockResolvedValueOnce(
      errorResponse(400, "validation_error", "Invalid request body", { title: "Required" })
    );

    const err = await client.reminders
      .create({ title: "", scheduledAt: "bad" })
      .catch((e: unknown) => e);
    expect(err).toBeInstanceOf(ApiFailure);
    const failure = err as ApiFailure;
    expect(failure.code).toBe("validation");
    expect(failure.fields?.title).toBe("Required");
  });

  it("401 invalid_token → code unauthorized + session cleared", async () => {
    const client = await loadClient();
    window.localStorage.setItem(
      "accessbridge:http-session",
      JSON.stringify({
        user: { id: "u1" },
        accessToken: "expired",
        expiresAt: new Date(Date.now() + 60_000).toISOString(),
      })
    );
    fetchMock.mockResolvedValueOnce(
      errorResponse(401, "invalid_token", "Session is invalid or expired")
    );

    const err = await client.jobs.list().catch((e: unknown) => e);
    expect((err as ApiFailure).code).toBe("unauthorized");
    expect(client.auth.getSession()).toBeNull();
  });

  it("login failure keeps invalid_credentials and adds a password field", async () => {
    const client = await loadClient();
    fetchMock.mockResolvedValueOnce(
      errorResponse(401, "invalid_credentials", "Incorrect email or password")
    );

    const err = await client.auth
      .login({ email: "x@y.dev", password: "no" })
      .catch((e: unknown) => e);
    const failure = err as ApiFailure;
    expect(failure).toBeInstanceOf(ApiFailure);
    expect(failure.code).toBe("invalid_credentials");
    expect(failure.fields?.password).toBeTruthy();
  });

  it("network failure → friendly ApiFailure (no raw error leaked)", async () => {
    const client = await loadClient();
    fetchMock.mockRejectedValueOnce(new Error("ECONNREFUSED 127.0.0.1:4000"));

    const err = await client.boards.list().catch((e: unknown) => e);
    const failure = err as ApiFailure;
    expect(failure).toBeInstanceOf(ApiFailure);
    expect(failure.code).toBe("network");
    expect(failure.message).not.toContain("ECONNREFUSED");
  });

  it("routes learning simplify/summarize to the right endpoints", async () => {
    const client = await loadClient();
    fetchMock.mockResolvedValue(jsonResponse({ id: "job1" }));

    await client.jobs.create({
      module: "learning",
      taskType: "simplify",
      sourceText: "text",
      inputOptions: { level: "simple", mode: "local" },
    });
    await client.jobs.create({
      module: "learning",
      taskType: "summarize",
      sourceText: "text",
    });
    await client.jobs.create({
      module: "hearing",
      taskType: "transcription",
      fileId: "f1",
    });
    await client.jobs.create({
      module: "vision",
      taskType: "ocr",
      fileId: "f2",
    });

    const urls = fetchMock.mock.calls.map((c) => c[0]);
    expect(urls[0]).toBe(`${BASE}/learning/simplify`);
    expect(urls[1]).toBe(`${BASE}/learning/summarize`);
    expect(urls[2]).toBe(`${BASE}/hearing/transcribe`);
    expect(urls[3]).toBe(`${BASE}/vision/ocr`);

    const simplifyBody = JSON.parse(
      (fetchMock.mock.calls[0][1] as RequestInit).body as string
    );
    expect(simplifyBody.level).toBe("simple");
    expect(simplifyBody.mode).toBe("local");
  });

  it("maps UI simplification levels to the backend vocabulary", async () => {
    const client = await loadClient();
    fetchMock.mockResolvedValue(jsonResponse({ id: "job" }));
    for (const level of ["standard", "basic"]) {
      await client.jobs.create({ module: "learning", taskType: "simplify", sourceText: "text", inputOptions: { level } });
    }
    const bodies = fetchMock.mock.calls.map((call) => JSON.parse((call[1] as RequestInit).body as string));
    expect(bodies.map((body) => body.level)).toEqual(["medium", "simple"]);
  });

  it("uploads route audio to hearing and images to vision", async () => {
    const client = await loadClient();
    fetchMock.mockResolvedValueOnce(jsonResponse({ id: "file1" })).mockResolvedValueOnce(
      jsonResponse({ id: "file2" })
    );

    const file = new File(["x"], "a.png", { type: "image/png" });
    await client.files.upload(file, "image");
    await client.files.upload(file, "audio");

    expect(fetchMock.mock.calls[0][0]).toBe(`${BASE}/vision/upload`);
    expect(fetchMock.mock.calls[1][0]).toBe(`${BASE}/hearing/upload`);
    expect(fetchMock.mock.calls[0][1]!.body).toBeInstanceOf(FormData);
  });

  it("activity list omits the module param for 'all'", async () => {
    const client = await loadClient();
    fetchMock
      .mockResolvedValueOnce(jsonResponse([]))
      .mockResolvedValueOnce(jsonResponse([]))
      .mockResolvedValueOnce(jsonResponse([]));

    await client.activity.list();
    await client.activity.list({ module: "all" });
    await client.activity.list({ module: "vision" });

    expect(fetchMock.mock.calls[0][0]).toBe(`${BASE}/activity`);
    expect(fetchMock.mock.calls[1][0]).toBe(`${BASE}/activity`);
    expect(fetchMock.mock.calls[2][0]).toBe(`${BASE}/activity?module=vision`);
  });

  it("logout clears the stored session even if the server call fails", async () => {
    const client = await loadClient();
    window.localStorage.setItem(
      "accessbridge:http-session",
      JSON.stringify({
        user: { id: "u1" },
        accessToken: "tok",
        expiresAt: new Date(Date.now() + 60_000).toISOString(),
      })
    );
    fetchMock.mockRejectedValueOnce(new Error("offline"));

    await client.auth.logout();
    expect(client.auth.getSession()).toBeNull();
  });
});
