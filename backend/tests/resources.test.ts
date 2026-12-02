/**
 * Resource CRUD: boards, items, phrases, reminders, activity, feedback,
 * contact, profile & preferences.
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

describe("resources", () => {
  let ctx: TestContext;
  let user: TestUser;

  beforeEach(async () => {
    ctx = makeTestApp();
    user = await registerUser(ctx.app);
  });

  describe("boards & items", () => {
    it("full board lifecycle with items", async () => {
      const board = await request(ctx.app)
        .post("/api/v1/communication/boards")
        .set(auth(user.token))
        .send({ title: "Kitchen", language: "en" });
      expect(board.status).toBe(201);
      const boardId = board.body.data.id as string;

      const item1 = await request(ctx.app)
        .post(`/api/v1/communication/boards/${boardId}/items`)
        .set(auth(user.token))
        .send({ label: "Water", symbol: "💧" });
      expect(item1.status).toBe(201);
      expect(item1.body.data.position).toBe(1);
      expect(item1.body.data.spokenText).toBe("Water"); // defaults to label

      const item2 = await request(ctx.app)
        .post(`/api/v1/communication/boards/${boardId}/items`)
        .set(auth(user.token))
        .send({ label: "Food", spokenText: "I am hungry", symbol: "🍽️" });
      expect(item2.body.data.position).toBe(2);

      const items = await request(ctx.app)
        .get(`/api/v1/communication/boards/${boardId}/items`)
        .set(auth(user.token));
      expect(items.body.data).toHaveLength(2);
      expect(items.body.data[0].label).toBe("Water");

      const renamed = await request(ctx.app)
        .patch(`/api/v1/communication/boards/${boardId}`)
        .set(auth(user.token))
        .send({ title: "Kitchen v2" });
      expect(renamed.body.data.title).toBe("Kitchen v2");

      // Deleting the board cascades to items.
      const del = await request(ctx.app)
        .delete(`/api/v1/communication/boards/${boardId}`)
        .set(auth(user.token));
      expect(del.status).toBe(200);
      const after = await request(ctx.app)
        .get(`/api/v1/communication/boards/${boardId}`)
        .set(auth(user.token));
      expect(after.status).toBe(404);
    });

    it("rejects empty board title (400)", async () => {
      const res = await request(ctx.app)
        .post("/api/v1/communication/boards")
        .set(auth(user.token))
        .send({ title: "   " });
      expect(res.status).toBe(400);
      expect(res.body.error.fields.title).toBeTruthy();
    });

    it("rejects invalid item payload (400 with fields)", async () => {
      const board = await request(ctx.app)
        .post("/api/v1/communication/boards")
        .set(auth(user.token))
        .send({ title: "B" });
      const res = await request(ctx.app)
        .post(`/api/v1/communication/boards/${board.body.data.id}/items`)
        .set(auth(user.token))
        .send({ label: "", symbol: "" });
      expect(res.status).toBe(400);
      expect(res.body.error.fields.label).toBeTruthy();
    });
  });

  describe("saved phrases", () => {
    it("create, list, delete", async () => {
      const created = await request(ctx.app)
        .post("/api/v1/communication/phrases")
        .set(auth(user.token))
        .send({ phrase: "Please speak slowly", category: "clear" });
      expect(created.status).toBe(201);

      const list = await request(ctx.app)
        .get("/api/v1/communication/phrases")
        .set(auth(user.token));
      expect(list.body.data).toHaveLength(1);

      const del = await request(ctx.app)
        .delete(`/api/v1/communication/phrases/${created.body.data.id}`)
        .set(auth(user.token));
      expect(del.status).toBe(200);

      const after = await request(ctx.app)
        .get("/api/v1/communication/phrases")
        .set(auth(user.token));
      expect(after.body.data).toHaveLength(0);
    });
  });

  describe("reminders", () => {
    it("create, list sorted by time, patch completion, delete", async () => {
      const later = new Date(Date.now() + 7200_000).toISOString();
      const sooner = new Date(Date.now() + 3600_000).toISOString();

      const r1 = await request(ctx.app)
        .post("/api/v1/daily-life/reminders")
        .set(auth(user.token))
        .send({ title: "Later", scheduledAt: later });
      expect(r1.status).toBe(201);

      const r2 = await request(ctx.app)
        .post("/api/v1/daily-life/reminders")
        .set(auth(user.token))
        .send({ title: "Sooner", scheduledAt: sooner, description: "take meds" });
      expect(r2.status).toBe(201);

      const list = await request(ctx.app)
        .get("/api/v1/daily-life/reminders")
        .set(auth(user.token));
      expect(list.body.data[0].title).toBe("Sooner");
      expect(list.body.data[0].timezone).toBe("Asia/Kolkata");

      const patched = await request(ctx.app)
        .patch(`/api/v1/daily-life/reminders/${r2.body.data.id}`)
        .set(auth(user.token))
        .send({ isCompleted: true });
      expect(patched.body.data.isCompleted).toBe(true);

      const del = await request(ctx.app)
        .delete(`/api/v1/daily-life/reminders/${r1.body.data.id}`)
        .set(auth(user.token));
      expect(del.status).toBe(200);
    });

    it("rejects invalid scheduledAt (400)", async () => {
      const res = await request(ctx.app)
        .post("/api/v1/daily-life/reminders")
        .set(auth(user.token))
        .send({ title: "X", scheduledAt: "tomorrow-ish" });
      expect(res.status).toBe(400);
      expect(res.body.error.fields.scheduledAt).toBeTruthy();
    });

    it("rejects empty patch (400)", async () => {
      const res = await request(ctx.app)
        .post("/api/v1/daily-life/reminders")
        .set(auth(user.token))
        .send({});
      expect(res.status).toBe(400);
      expect(res.body.error.fields.title).toBeTruthy();
    });
  });

  describe("activity history", () => {
    it("lists own entries, filters by module, deletes one, clears all", async () => {
      // Registration created a "general" entry.
      const initial = await request(ctx.app)
        .get("/api/v1/activity")
        .set(auth(user.token));
      expect(initial.status).toBe(200);
      expect(initial.body.data.length).toBeGreaterThanOrEqual(1);

      await request(ctx.app)
        .post("/api/v1/communication/boards")
        .set(auth(user.token))
        .send({ title: "Board for activity" });

      const all = await request(ctx.app)
        .get("/api/v1/activity")
        .set(auth(user.token));
      const target = all.body.data.find((a: { action: string }) => a.action === "Account created");
      expect(target).toBeTruthy();

      const filtered = await request(ctx.app)
        .get("/api/v1/activity?module=communication")
        .set(auth(user.token));
      expect(
        filtered.body.data.every((a: { module: string }) => a.module === "communication")
      ).toBe(true);

      const delOne = await request(ctx.app)
        .delete(`/api/v1/activity/${target.id}`)
        .set(auth(user.token));
      expect(delOne.status).toBe(200);

      const cleared = await request(ctx.app)
        .delete("/api/v1/activity")
        .set(auth(user.token));
      expect(cleared.status).toBe(200);

      const empty = await request(ctx.app)
        .get("/api/v1/activity")
        .set(auth(user.token));
      expect(empty.body.data).toHaveLength(0);
    });

    it("deleting a foreign activity → 404", async () => {
      const other = await registerUser(ctx.app);
      const list = await request(ctx.app)
        .get("/api/v1/activity")
        .set(auth(other.token));
      const entryId = list.body.data[0].id as string;

      const res = await request(ctx.app)
        .delete(`/api/v1/activity/${entryId}`)
        .set(auth(user.token));
      expect(res.status).toBe(404);
    });

    it("rejects invalid module filter (400)", async () => {
      const res = await request(ctx.app)
        .get("/api/v1/activity?module=bogus")
        .set(auth(user.token));
      expect(res.status).toBe(400);
    });
  });

  describe("feedback & contact", () => {
    it("accepts valid feedback (authenticated)", async () => {
      const res = await request(ctx.app)
        .post("/api/v1/feedback")
        .set(auth(user.token))
        .send({ module: "vision", rating: 5, comment: "Great OCR" });
      expect(res.status).toBe(201);
      expect(res.body.data.rating).toBe(5);
    });

    it("requires auth for feedback (401)", async () => {
      const res = await request(ctx.app)
        .post("/api/v1/feedback")
        .send({ module: "vision", rating: 5 });
      expect(res.status).toBe(401);
    });

    it("rejects rating out of range (400)", async () => {
      const res = await request(ctx.app)
        .post("/api/v1/feedback")
        .set(auth(user.token))
        .send({ module: "vision", rating: 9 });
      expect(res.status).toBe(400);
      expect(res.body.error.fields.rating).toBeTruthy();
    });

    it("contact form works without auth", async () => {
      const res = await request(ctx.app)
        .post("/api/v1/contact")
        .send({
          name: "Visitor",
          email: "visitor@test.dev",
          subject: "Hello",
          message: "Testing the contact endpoint",
        });
      expect(res.status).toBe(201);
    });

    it("rejects contact without message (400)", async () => {
      const res = await request(ctx.app)
        .post("/api/v1/contact")
        .send({ name: "V", email: "v@test.dev", subject: "S", message: "" });
      expect(res.status).toBe(400);
    });
  });

  describe("profile & preferences", () => {
    it("updates profile fields", async () => {
      const res = await request(ctx.app)
        .patch("/api/v1/users/me")
        .set(auth(user.token))
        .send({ displayName: "New Name", onboarded: true, preferredLocale: "kn" });
      expect(res.status).toBe(200);
      expect(res.body.data.displayName).toBe("New Name");
      expect(res.body.data.onboarded).toBe(true);
      expect(res.body.data.preferredLocale).toBe("kn");
    });

    it("updates preferences (partial)", async () => {
      const res = await request(ctx.app)
        .patch("/api/v1/users/me/preferences")
        .set(auth(user.token))
        .send({ textScale: 1.5, contrastMode: "high", reducedMotion: true });
      expect(res.status).toBe(200);
      expect(res.body.data.textScale).toBe(1.5);
      expect(res.body.data.contrastMode).toBe("high");
      expect(res.body.data.captionsEnabled).toBe(true); // unchanged default
    });

    it("rejects textScale out of range (400)", async () => {
      const res = await request(ctx.app)
        .patch("/api/v1/users/me/preferences")
        .set(auth(user.token))
        .send({ textScale: 9 });
      expect(res.status).toBe(400);
    });

    it("rejects unknown locale (400)", async () => {
      const res = await request(ctx.app)
        .patch("/api/v1/users/me")
        .set(auth(user.token))
        .send({ preferredLocale: "xx" });
      expect(res.status).toBe(400);
    });
  });
});
