import { expect, test } from "@playwright/test";

/**
 * Phase 4 full-stack API integration: real Express backend + real FastAPI
 * ai-service, exercised over HTTP exactly as the frontend does.
 */

const API = "http://localhost:4000/api/v1";

interface Envelope<T> {
  data?: T;
  error?: { code: string; message: string };
}

async function registerFresh(
  request: import("@playwright/test").APIRequestContext,
  email: string
): Promise<string> {
  const res = await request.post(`${API}/auth/register`, {
    data: { email, password: "Secret123!", displayName: "Stack E2E" },
  });
  expect(res.status()).toBe(201);
  const body = (await res.json()) as Envelope<{ accessToken: string }>;
  return body.data!.accessToken;
}

test("health and config endpoints respond", async ({ request }) => {
  const health = await request.get(`${API}/health`);
  expect(health.status()).toBe(200);
  const body = (await health.json()) as Envelope<{ status: string }>;
  expect(body.data?.status).toBe("ok");
  expect(health.headers()["x-content-type-options"]).toBe("nosniff");
});

test("register → login → me round-trip", async ({ request }) => {
  const email = `stack-${Date.now()}@example.com`;
  const token = await registerFresh(request, email);

  const login = await request.post(`${API}/auth/login`, {
    data: { email, password: "Secret123!" },
  });
  expect(login.status()).toBe(200);

  const me = await request.get(`${API}/users/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(me.status()).toBe(200);
  const body = (await me.json()) as Envelope<{ email: string }>;
  expect(body.data?.email).toBe(email);
});

test("board CRUD + cross-user 404 (IDOR probe)", async ({ request }) => {
  const owner = await registerFresh(request, `owner-${Date.now()}@example.com`);
  const attacker = await registerFresh(request, `attacker-${Date.now()}@example.com`);

  const created = await request.post(`${API}/communication/boards`, {
    headers: { Authorization: `Bearer ${owner}` },
    data: { title: "Stack board" },
  });
  expect(created.status()).toBe(201);
  const boardId = ((await created.json()) as Envelope<{ id: string }>).data!.id;

  const read = await request.get(`${API}/communication/boards/${boardId}`, {
    headers: { Authorization: `Bearer ${owner}` },
  });
  expect(read.status()).toBe(200);

  const foreign = await request.get(`${API}/communication/boards/${boardId}`, {
    headers: { Authorization: `Bearer ${attacker}` },
  });
  expect(foreign.status()).toBe(404);

  const deleted = await request.delete(`${API}/communication/boards/${boardId}`, {
    headers: { Authorization: `Bearer ${attacker}` },
  });
  expect(deleted.status()).toBe(404); // ownership → 404, not 403/500
});

test("learning simplify completes against the live ai-service", async ({ request }) => {
  const token = await registerFresh(request, `learn-${Date.now()}@example.com`);

  const jobRes = await request.post(`${API}/learning/simplify`, {
    headers: { Authorization: `Bearer ${token}` },
    data: {
      sourceText: "The quick brown fox jumps over the lazy dog while the hunter watches.",
      level: "simple",
    },
  });
  expect(jobRes.status()).toBe(201);
  const jobId = ((await jobRes.json()) as Envelope<{ id: string }>).data!.id;

  let status = "pending";
  let result: unknown;
  for (let i = 0; i < 60 && status !== "completed"; i++) {
    await new Promise((r) => setTimeout(r, 500));
    const poll = await request.get(`${API}/jobs/${jobId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(poll.status()).toBe(200);
    const body = (await poll.json()) as Envelope<{ status: string; result?: unknown }>;
    status = body.data!.status;
    result = body.data!.result;
    expect(["pending", "running", "completed", "failed"]).toContain(status);
  }
  expect(status).toBe("completed");
  expect(JSON.stringify(result)).toContain("fox");
});

test("vision describe completes on a real upload (live ai-service)", async ({ request }) => {
  const token = await registerFresh(request, `vision-${Date.now()}@example.com`);

  // 1×1 transparent PNG.
  const png = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
    "base64"
  );

  const upload = await request.post(`${API}/vision/upload`, {
    headers: { Authorization: `Bearer ${token}` },
    multipart: {
      file: {
        name: "pixel.png",
        mimeType: "image/png",
        buffer: png,
      },
    },
  });
  expect(upload.status()).toBe(201);
  const fileId = ((await upload.json()) as Envelope<{ id: string }>).data!.id;

  const res = await request.post(`${API}/vision/describe`, {
    headers: { Authorization: `Bearer ${token}` },
    data: { fileId },
  });
  expect(res.status()).toBe(201);
  const jobId = ((await res.json()) as Envelope<{ id: string }>).data!.id;

  let status = "pending";
  let result: unknown;
  for (let i = 0; i < 60 && status !== "completed"; i++) {
    await new Promise((r) => setTimeout(r, 500));
    const poll = await request.get(`${API}/jobs/${jobId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(poll.status()).toBe(200);
    const body = (await poll.json()) as Envelope<{ status: string; result?: unknown }>;
    status = body.data!.status;
    result = body.data!.result;
    expect(["pending", "running", "completed", "failed"]).toContain(status);
  }
  expect(status).toBe("completed");
  expect(result).toBeTruthy();
});

test("security posture over HTTP: 403 foreign origin, 401 no token", async ({ request }) => {
  const foreign = await request.get(`${API}/health`, {
    headers: { Origin: "https://evil.example" },
  });
  expect(foreign.status()).toBe(403);

  const noAuth = await request.get(`${API}/users/me`);
  expect(noAuth.status()).toBe(401);
});

test("browser can log in against the real backend", async ({ page }) => {
  const email = `ui-stack-${Date.now()}@example.com`;
  const reg = await page.request.post(`${API}/auth/register`, {
    data: { email, password: "Secret123!", displayName: "UI Stack" },
  });
  expect(reg.status()).toBe(201);

  await page.goto("/login");
  await page.getByRole("textbox", { name: "Email", exact: true }).fill(email);
  await page.getByRole("textbox", { name: "Password", exact: true }).fill("Secret123!");
  await page.getByRole("button", { name: /log in|sign in/i }).click();
  await page.waitForURL(/\/dashboard|\/onboarding|\/communication/, { timeout: 30_000 });
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

async function loginAs(
  request: import("@playwright/test").APIRequestContext,
  email: string,
  password: string
): Promise<string> {
  const res = await request.post(`${API}/auth/login`, { data: { email, password } });
  expect(res.status()).toBe(200);
  const body = (await res.json()) as Envelope<{ accessToken: string }>;
  return body.data!.accessToken;
}

async function waitForJob(
  request: import("@playwright/test").APIRequestContext,
  token: string,
  jobId: string
): Promise<{ status: string; result?: unknown }> {
  let last: { status: string; result?: unknown } = { status: "pending" };
  for (let i = 0; i < 60 && last.status !== "completed"; i++) {
    await new Promise((r) => setTimeout(r, 500));
    const poll = await request.get(`${API}/jobs/${jobId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(poll.status()).toBe(200);
    last = ((await poll.json()) as Envelope<{ status: string; result?: unknown }>).data!;
    expect(["pending", "processing", "completed"]).toContain(last.status);
  }
  return last;
}

test("hearing: upload wav → transcribe job completes (live ai-service)", async ({ request }) => {
  const token = await registerFresh(request, `hear-${Date.now()}@example.com`);

  // Minimal 44-byte RIFF/WAVE header + 8 bytes of silence.
  const wav = Buffer.concat([
    Buffer.from("RIFF"),
    Buffer.from([44, 0, 0, 0]),
    Buffer.from("WAVEfmt "),
    Buffer.from([16, 0, 0, 0, 1, 0, 1, 0, 0x40, 0x1f, 0, 0, 0x40, 0x1f, 0, 0, 1, 0, 8, 0]),
    Buffer.from("data"),
    Buffer.from([8, 0, 0, 0]),
    Buffer.alloc(8, 0x80),
  ]);

  const upload = await request.post(`${API}/hearing/upload`, {
    headers: { Authorization: `Bearer ${token}` },
    multipart: { file: { name: "clip.wav", mimeType: "audio/wav", buffer: wav } },
  });
  expect(upload.status()).toBe(201);
  const fileId = ((await upload.json()) as Envelope<{ id: string }>).data!.id;

  const created = await request.post(`${API}/hearing/transcribe`, {
    headers: { Authorization: `Bearer ${token}` },
    data: { fileId },
  });
  expect(created.status()).toBe(201);
  const jobId = ((await created.json()) as Envelope<{ id: string }>).data!.id;

  const job = await waitForJob(request, token, jobId);
  expect(job.status).toBe("completed");
  expect(job.result).toBeTruthy();
});

test("learning: summarize job completes (live ai-service)", async ({ request }) => {
  const token = await registerFresh(request, `summ-${Date.now()}@example.com`);
  const created = await request.post(`${API}/learning/summarize`, {
    headers: { Authorization: `Bearer ${token}` },
    data: {
      sourceText:
        "AccessBridge helps people communicate. The platform bundles vision, hearing and learning assistants. Equal access is the goal.",
      sentenceCount: 1,
    },
  });
  expect(created.status()).toBe(201);
  const jobId = ((await created.json()) as Envelope<{ id: string }>).data!.id;
  const job = await waitForJob(request, token, jobId);
  expect(job.status).toBe("completed");
  expect(JSON.stringify(job.result)).toContain("AccessBridge");
});

test("daily-life: reminder create → list → update → delete round-trip", async ({ request }) => {
  const token = await registerFresh(request, `rem-${Date.now()}@example.com`);

  const created = await request.post(`${API}/daily-life/reminders`, {
    headers: { Authorization: `Bearer ${token}` },
    data: { title: "E2E reminder", scheduledAt: "2026-11-28T09:00:00.000Z" },
  });
  expect(created.status()).toBe(201);
  const id = ((await created.json()) as Envelope<{ id: string }>).data!.id;

  const list = await request.get(`${API}/daily-life/reminders`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(list.status()).toBe(200);
  const items = (await list.json()) as Envelope<Array<{ id: string }>>;
  expect(items.data!.some((r) => r.id === id)).toBe(true);

  const patched = await request.patch(`${API}/daily-life/reminders/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
    data: { isCompleted: true },
  });
  expect(patched.status()).toBe(200);
  expect(((await patched.json()) as Envelope<{ isCompleted: boolean }>).data!.isCompleted).toBe(true);

  const deleted = await request.delete(`${API}/daily-life/reminders/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(deleted.status()).toBe(200);

  const after = (await (await request.get(`${API}/daily-life/reminders`, {
    headers: { Authorization: `Bearer ${token}` },
  })).json()) as Envelope<Array<{ id: string }>>;
  expect(after.data!.some((r) => r.id === id)).toBe(false);
});

test("general: feedback (auth) and contact (public) accept submissions", async ({ request }) => {
  const token = await registerFresh(request, `fb-${Date.now()}@example.com`);

  const feedback = await request.post(`${API}/feedback`, {
    headers: { Authorization: `Bearer ${token}` },
    data: { module: "general", rating: 5, comment: "e2e feedback" },
  });
  expect(feedback.status()).toBe(201);

  const contact = await request.post(`${API}/contact`, {
    data: {
      name: "E2E",
      email: "e2e@example.com",
      subject: "Hello",
      message: "Automated contact form check.",
    },
  });
  expect(contact.status()).toBe(201);
});

test("activity feed lists entries for the signed-in user", async ({ request }) => {
  const token = await registerFresh(request, `act-${Date.now()}@example.com`);
  const res = await request.get(`${API}/activity?limit=5`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(res.status()).toBe(200);
  const body = (await res.json()) as Envelope<unknown[]>;
  expect(Array.isArray(body.data)).toBe(true);
});

test("admin: stats + honest backup status; non-admin forbidden", async ({ request }) => {
  const admin = await loginAs(request, "demo@accessbridge.ai", "Demo1234!");

  const stats = await request.get(`${API}/admin/stats`, {
    headers: { Authorization: `Bearer ${admin}` },
  });
  expect(stats.status()).toBe(200);

  const backup = await request.get(`${API}/admin/backup-status`, {
    headers: { Authorization: `Bearer ${admin}` },
  });
  expect(backup.status()).toBe(200);
  const body = (await backup.json()) as Envelope<{ backups: { verified: boolean; status: string } }>;
  expect(body.data!.backups.verified).toBe(false); // never claims unverified backups
  expect(body.data!.backups.status).toBe("not_configured");

  const outsider = await registerFresh(request, `noadmin-${Date.now()}@example.com`);
  const forbidden = await request.get(`${API}/admin/stats`, {
    headers: { Authorization: `Bearer ${outsider}` },
  });
  expect(forbidden.status()).toBe(403);
});
