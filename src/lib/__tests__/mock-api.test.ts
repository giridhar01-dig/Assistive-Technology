import { beforeEach, describe, expect, it } from "vitest";
import api, { ApiFailure } from "@/lib/api/mock-client";
import { DEMO_CREDENTIALS } from "@/lib/utils/constants";

async function signInDemo() {
  return api.auth.login({
    email: DEMO_CREDENTIALS.email,
    password: DEMO_CREDENTIALS.password,
  });
}

describe("mock API — auth", () => {
  beforeEach(async () => {
    // Fresh DB per test (vitest.setup resets storage; reseed by reading).
  });

  it("signs in the seeded demo account", async () => {
    const session = await signInDemo();
    expect(session.user.email).toBe(DEMO_CREDENTIALS.email);
    expect(session.accessToken).toBeTruthy();
    expect(api.auth.getSession()?.user.id).toBe(session.user.id);
  });

  it("rejects wrong passwords with a field error", async () => {
    await expect(
      api.auth.login({ email: DEMO_CREDENTIALS.email, password: "wrongPass1" })
    ).rejects.toThrowError(ApiFailure);
    try {
      await api.auth.login({ email: DEMO_CREDENTIALS.email, password: "wrongPass1" });
    } catch (error) {
      expect((error as ApiFailure).fields?.password).toBeDefined();
    }
  });

  it("registers a new account and starts it empty", async () => {
    const session = await api.auth.register({
      displayName: "New User",
      email: "new.user@example.com",
      password: "brandNew1",
    });
    expect(session.user.onboarded).toBe(false);

    // The new user must see no reminders from the demo seed.
    await api.auth.logout();
    await api.auth.login({ email: "new.user@example.com", password: "brandNew1" });
    const reminders = await api.reminders.list();
    expect(reminders).toHaveLength(0);
    const activities = await api.activity.list();
    expect(activities.some((a) => a.action === "Account created")).toBe(true);
  });

  it("rejects duplicate registrations", async () => {
    await expect(
      api.auth.register({
        displayName: "Dup",
        email: DEMO_CREDENTIALS.email, // already seeded
        password: "whatever1",
      })
    ).rejects.toThrowError(/already exists/i);
  });

  it("enforces password policy server-side", async () => {
    await expect(
      api.auth.register({
        displayName: "Weak",
        email: "weak@example.com",
        password: "allletters",
      })
    ).rejects.toThrowError(ApiFailure);
  });

  it("logs out and blocks protected routes afterwards", async () => {
    await signInDemo();
    await api.auth.logout();
    expect(api.auth.getSession()).toBeNull();
    await expect(api.reminders.list()).rejects.toThrowError(/session|sign in/i);
  });

  it("returns the same message for password reset regardless of existence", async () => {
    const known = await api.auth.requestPasswordReset(DEMO_CREDENTIALS.email);
    const unknown = await api.auth.requestPasswordReset("ghost@example.com");
    expect(known.message).toBe(unknown.message);
  });
});

describe("mock API — reminders CRUD", () => {
  it("creates, lists, updates and deletes reminders", async () => {
    await signInDemo();

    const created = await api.reminders.create({
      title: "Physio exercise",
      description: "15 minutes",
      scheduledAt: "2030-06-01T10:00:00.000Z",
      timezone: "Asia/Kolkata",
    });
    expect(created.title).toBe("Physio exercise");
    expect(created.isCompleted).toBe(false);

    const list = await api.reminders.list();
    expect(list.some((r) => r.id === created.id)).toBe(true);

    const updated = await api.reminders.update(created.id, { isCompleted: true });
    expect(updated.isCompleted).toBe(true);

    await api.reminders.delete(created.id);
    const after = await api.reminders.list();
    expect(after.some((r) => r.id === created.id)).toBe(false);
  });

  it("validates reminder input", async () => {
    await signInDemo();
    await expect(
      api.reminders.create({
        title: "",
        description: "",
        scheduledAt: "",
        timezone: "UTC",
      })
    ).rejects.toThrowError(ApiFailure);
  });
});

describe("mock API — ownership isolation (IDOR guard)", () => {
  it("one user cannot read another user's records", async () => {
    // Demo user creates a reminder.
    await signInDemo();
    const mine = await api.reminders.create({
      title: "Private reminder",
      description: "",
      scheduledAt: "2030-01-01T08:00:00.000Z",
      timezone: "UTC",
    });

    // Sign out and register an attacker account.
    await api.auth.logout();
    await api.auth.register({
      displayName: "Attacker",
      email: "attacker@example.com",
      password: "attackPass1",
    });

    // The id exists in storage but must not be visible or mutable.
    const attackerReminders = await api.reminders.list();
    expect(attackerReminders.some((r) => r.id === mine.id)).toBe(false);

    await expect(api.reminders.delete(mine.id)).rejects.toThrowError(/not found/i);
    await expect(api.reminders.update(mine.id, { title: "hacked" })).rejects.toThrowError(
      /not found/i
    );
  });

  it("boards and items are scoped to their owner", async () => {
    await signInDemo();
    const board = await api.boards.create({ title: "Mine", language: "en" });
    const item = await api.boardItems.create(board.id, {
      label: "Hi",
      spokenText: "Hello there.",
      symbol: "👋",
    });

    await api.auth.logout();
    await api.auth.register({
      displayName: "Other",
      email: "other@example.com",
      password: "otherPass1",
    });

    await expect(api.boardItems.list(board.id)).rejects.toThrowError(/not found/i);
    await expect(api.boardItems.delete(item.id)).rejects.toThrowError(/not found/i);
    await expect(api.boards.delete(board.id)).rejects.toThrowError(/not found/i);
  });
});

describe("mock API — communication boards", () => {
  it("supports board + item lifecycle", async () => {
    await signInDemo();
    const board = await api.boards.create({ title: "Restaurant", language: "en" });
    expect(board.title).toBe("Restaurant");

    const item = await api.boardItems.create(board.id, {
      label: "Menu",
      spokenText: "Could I see the menu, please?",
      symbol: "🍽️",
    });
    expect(item.position).toBe(0);

    const items = await api.boardItems.list(board.id);
    expect(items).toHaveLength(1);

    await api.boardItems.update(item.id, { label: "Food menu" });
    const afterUpdate = await api.boardItems.list(board.id);
    expect(afterUpdate[0].label).toBe("Food menu");

    // Deleting the board removes its items too.
    await api.boards.delete(board.id);
    await expect(api.boardItems.list(board.id)).rejects.toThrowError(/not found/i);
  });

  it("validates board and tile input", async () => {
    await signInDemo();
    await expect(api.boards.create({ title: "  ", language: "en" })).rejects.toThrowError(
      ApiFailure
    );
    const board = await api.boards.create({ title: "Valid", language: "en" });
    await expect(
      api.boardItems.create(board.id, { label: "", spokenText: "", symbol: "" })
    ).rejects.toThrowError(ApiFailure);
  });
});

describe("mock API — AI jobs lifecycle", () => {
  it("runs pending → processing → completed with a result", async () => {
    await signInDemo();
    const job = await api.jobs.create({
      module: "vision",
      taskType: "image-description",
      inputOptions: { originalName: "photo.png" },
    });
    expect(job.status).toBe("pending");
    expect(job.result).toBeNull();

    // The mock schedules completion after ~1.4s.
    await new Promise((resolve) => setTimeout(resolve, 2000));
    const finished = await api.jobs.get(job.id);
    expect(finished.status).toBe("completed");
    expect(finished.result?.text).toBeTruthy();
    expect(finished.completedAt).toBeTruthy();
  }, 5000);

  it("marks simulated provider failures as failed", async () => {
    await signInDemo();
    const job = await api.jobs.create({
      module: "vision",
      taskType: "ocr",
      simulateFailure: true,
    });
    await new Promise((resolve) => setTimeout(resolve, 2000));
    const finished = await api.jobs.get(job.id);
    expect(finished.status).toBe("failed");
    expect(finished.errorCode).toBe("provider_unavailable");
  }, 5000);

  it("runs real local learning algorithms when mode is local", async () => {
    await signInDemo();
    const job = await api.jobs.create({
      module: "learning",
      taskType: "summarize",
      sourceText:
        "The quick brown fox jumps over the lazy dog. This sentence is here to provide enough content for summarization testing purposes. A third sentence exists so the algorithm has choices to make.",
      inputOptions: { sentenceCount: 1, mode: "local" },
    });
    await new Promise((resolve) => setTimeout(resolve, 2000));
    const finished = await api.jobs.get(job.id);
    expect(finished.status).toBe("completed");
    expect(finished.result?.provider).toBe("local-extractive-v1");
    expect(finished.result?.text.length).toBeGreaterThan(0);
  }, 5000);

  it("requires text for learning tasks", async () => {
    await signInDemo();
    await expect(
      api.jobs.create({ module: "learning", taskType: "summarize", sourceText: "  " })
    ).rejects.toThrowError(ApiFailure);
  });

  it("cancels jobs that are still running", async () => {
    await signInDemo();
    const job = await api.jobs.create({ module: "hearing", taskType: "transcription" });
    const cancelled = await api.jobs.cancel(job.id);
    expect(cancelled.status).toBe("cancelled");

    // Completed jobs cannot be cancelled.
    await new Promise((resolve) => setTimeout(resolve, 2000));
    await expect(api.jobs.cancel(job.id)).rejects.toThrowError(/already finished/i);
  }, 5000);
});

describe("mock API — files", () => {
  it("accepts valid files and rejects bad types", async () => {
    await signInDemo();
    const good = new File(["hello"], "notes.txt", { type: "text/plain" });
    const uploaded = await api.files.upload(good, "document");
    expect(uploaded.originalName).toBe("notes.txt");
    expect(uploaded.processingStatus).toBe("pending");

    const bad = new File(["x"], "malware.exe", { type: "application/x-msdownload" });
    await expect(api.files.upload(bad, "document")).rejects.toThrowError(/not a supported/i);
  });

  it("rejects files above the size limit", async () => {
    await signInDemo();
    const big = new File(["x"], "huge.txt", { type: "text/plain" });
    Object.defineProperty(big, "size", { value: 99 * 1024 * 1024 });
    await expect(api.files.upload(big, "document")).rejects.toThrowError(/larger than/i);
  });
});

describe("mock API — activity, feedback, contact", () => {
  it("logs activity for assistant runs and supports filtering", async () => {
    await signInDemo();
    await api.jobs.create({
      module: "vision",
      taskType: "ocr",
      inputOptions: { originalName: "scan.png" },
    });
    const all = await api.activity.list();
    expect(all.length).toBeGreaterThan(0);

    const visionOnly = await api.activity.list({ module: "vision" });
    expect(visionOnly.every((a) => a.module === "vision")).toBe(true);
  });

  it("clears only the caller's activity", async () => {
    await signInDemo();
    const before = (await api.activity.list()).length;
    expect(before).toBeGreaterThan(0);
    await api.activity.clear();
    expect(await api.activity.list()).toHaveLength(0);

    // Demo user still exists; other users unaffected (none in this test).
    await api.auth.login({ email: DEMO_CREDENTIALS.email, password: DEMO_CREDENTIALS.password });
  });

  it("validates feedback ratings", async () => {
    await signInDemo();
    await expect(
      api.feedback.create({ module: "vision", rating: 9, comment: "" })
    ).rejects.toThrowError(/between 1 and 5/i);
    const fb = await api.feedback.create({
      module: "vision",
      rating: 5,
      comment: "Great demo",
    });
    expect(fb.rating).toBe(5);
  });

  it("validates contact submissions with field errors", async () => {
    await expect(
      api.contact.submit({ name: "", email: "bad", subject: "", message: "short" })
    ).rejects.toThrowError(ApiFailure);

    const ok = await api.contact.submit({
      name: "Sam",
      email: "sam@example.com",
      subject: "general",
      message: "This message is long enough to be accepted by validation.",
    });
    expect(ok.id).toBeTruthy();
  });
});

describe("mock API — preferences", () => {
  it("updates and sanitises accessibility preferences", async () => {
    await signInDemo();
    const updated = await api.preferences.update({
      textScale: 99, // clamped
      contrastMode: "high",
      speechRate: -3, // clamped
      preferredLanguage: "kn" as never,
    });
    expect(updated.textScale).toBe(1.5);
    expect(updated.contrastMode).toBe("high");
    expect(updated.speechRate).toBe(0.5);
    expect(updated.preferredLanguage).toBe("kn");
  });
});
