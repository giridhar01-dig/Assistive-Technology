/**
 * Phase 3 database integration tests — run against a REAL PostgreSQL.
 *
 * Covers:
 *  - migrations apply + are idempotent
 *  - repository CRUD with ownership scoping (cross-user isolation)
 *  - persistence across app instances (data survives a new createApp)
 *  - Row Level Security as role `authenticated` (select scoping,
 *    insert with-check, foreign update/delete = 0 rows)
 *  - local storage provider round-trip (supabase provider needs
 *    credentials → documented as not runnable here)
 *  - honest backup-status endpoint
 *
 * Skips (ctx.skip) when no PostgreSQL is reachable at TEST_DATABASE_URL
 * (defaults to the local dev/test instance documented in .env.example).
 */

import { afterAll, beforeAll, describe, expect, it } from "vitest";
import pg, { type Pool } from "pg";
import request from "supertest";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { loadConfig, type AppConfig } from "../src/config/env";
import { runMigrations } from "../src/db/migrate";
import { createApp } from "../src/app";
import { createPostgresRepositories } from "../src/repositories/postgres";
import { LocalStorageProvider } from "../src/storage/provider";
import { FileService } from "../src/services/file-service";
import { auth, loginDemo, registerUser } from "./helpers";
import type { Repositories } from "../src/repositories/interfaces";

const TEST_URL =
  process.env.TEST_DATABASE_URL ??
  "postgres://accessbridge:local-dev-password@127.0.0.1:5432/accessbridge_test";

const { Pool: PgPool } = pg;

let pool: Pool | null = null;
let available = false;
let skipReason = "";
let config: AppConfig;
let repos: Repositories & { pool: Pool };

async function probe(url: string): Promise<string | null> {
  const p = new PgPool({ connectionString: url, connectionTimeoutMillis: 2500 });
  try {
    await p.query("select 1");
    return null;
  } catch (err) {
    return (err as Error).message;
  } finally {
    await p.end().catch(() => undefined);
  }
}

function guard(ctx: { skip: () => void }): void {
  if (!available) {
    console.warn(`[db-integration] SKIPPED — ${skipReason}`);
    ctx.skip();
  }
}

beforeAll(async () => {
  const failure = await probe(TEST_URL);
  if (failure) {
    skipReason = `no PostgreSQL at TEST_DATABASE_URL (${failure})`;
    return;
  }
  pool = new PgPool({ connectionString: TEST_URL });
  // Fresh schema for a deterministic run.
  await pool.query("drop schema if exists public cascade");
  await pool.query("create schema public");
  const result = await runMigrations(pool);
  expect(result.applied.length).toBeGreaterThanOrEqual(4);

  config = {
    ...loadConfig(),
    databaseUrl: TEST_URL,
    // Keep rate limits off for tests (vitest env already does this).
  };
  repos = createPostgresRepositories(TEST_URL);
  await repos.seedDemoDataIfEmpty(); // demo login used by admin tests
  available = true;
}, 30_000);

afterAll(async () => {
  await pool?.end().catch(() => undefined);
  await repos?.pool.end().catch(() => undefined);
});

describe("migrations", () => {
  it("are idempotent — second run applies nothing", async (ctx) => {
    guard(ctx);
    const again = await runMigrations(pool!);
    expect(again.applied).toHaveLength(0);
    expect(again.skipped.length).toBeGreaterThanOrEqual(4);
  });

  it("created every Phase 3 table", async (ctx) => {
    guard(ctx);
    const rows = await pool!.query<{ tablename: string }>(
      `select tablename from pg_tables where schemaname = 'public' order by tablename`
    );
    const names = rows.rows.map((r) => r.tablename);
    for (const table of [
      "profiles",
      "accessibility_preferences",
      "uploaded_files",
      "ai_jobs",
      "communication_boards",
      "board_items",
      "saved_phrases",
      "reminders",
      "feedback",
      "activity_history",
      "contact_messages",
      "schema_migrations",
    ]) {
      expect(names).toContain(table);
    }
  });

  it("enables RLS on every user-owned table", async (ctx) => {
    guard(ctx);
    const rows = await pool!.query<{ tablename: string; rowsecurity: boolean }>(
      `select tablename, rowsecurity from pg_tables
       where schemaname = 'public'
         and tablename in (
           'profiles','accessibility_preferences','uploaded_files','ai_jobs',
           'communication_boards','board_items','saved_phrases','reminders',
           'feedback','activity_history','contact_messages','schema_migrations'
         )`
    );
    expect(rows.rows).toHaveLength(12);
    for (const r of rows.rows) {
      expect(r.rowsecurity, `${r.tablename} must have RLS enabled`).toBe(true);
    }
  });
});

describe("postgres repositories", () => {
  it("registers users and persists them across app instances", async (ctx) => {
    guard(ctx);

    // App instance #1 — register + create a board.
    const app1 = createApp({ config, repos, aiClient: undefined });
    const user = await registerUser(app1, { email: "persist@test.dev" });
    const created = await request(app1)
      .post("/api/v1/communication/boards")
      .set(auth(user.token))
      .send({ title: "Persisted board" });
    expect(created.status).toBe(201);

    // App instance #2 — same database, fresh process-level state.
    const app2 = createApp({ config, repos });
    const login = await request(app2)
      .post("/api/v1/auth/login")
      .send({ email: "persist@test.dev", password: "Password123" });
    expect(login.status).toBe(200);
    const boards = await request(app2)
      .get("/api/v1/communication/boards")
      .set(auth(login.body.data.accessToken));
    expect(boards.status).toBe(200);
    expect(
      boards.body.data.some((b: { title: string }) => b.title === "Persisted board")
    ).toBe(true);
  }, 20_000);

  it("scopes every listing to the owner (cross-user isolation)", async (ctx) => {
    guard(ctx);
    const app = createApp({ config, repos });
    const alice = await registerUser(app, { email: "alice-db@test.dev" });
    const bob = await registerUser(app, { email: "bob-db@test.dev" });

    await request(app)
      .post("/api/v1/communication/boards")
      .set(auth(alice.token))
      .send({ title: "Alice only" });
    await request(app)
      .post("/api/v1/daily-life/reminders")
      .set(auth(alice.token))
      .send({ title: "Alice med", scheduledAt: new Date(Date.now() + 3600_000).toISOString() });

    const bobBoards = await request(app)
      .get("/api/v1/communication/boards")
      .set(auth(bob.token));
    const bobReminders = await request(app)
      .get("/api/v1/daily-life/reminders")
      .set(auth(bob.token));
    expect(bobBoards.body.data).toHaveLength(0);
    expect(bobReminders.body.data).toHaveLength(0);

    // Direct SQL scoping check as well.
    const rows = await pool!.query(
      `select count(*)::int as n from communication_boards where user_id = $1`,
      [alice.id]
    );
    expect(rows.rows[0]!.n).toBeGreaterThanOrEqual(1);
    const bobCount = await pool!.query(
      `select count(*)::int as n from communication_boards where user_id = $1`,
      [bob.id]
    );
    expect(bobCount.rows[0]!.n).toBe(0);
  }, 20_000);

  it("stores and retrieves jobs with JSON input/result intact", async (ctx) => {
    guard(ctx);
    const app = createApp({ config, repos });
    const user = await registerUser(app, { email: "jobs-db@test.dev" });

    const created = await request(app)
      .post("/api/v1/learning/simplify")
      .set(auth(user.token))
      .send({ sourceText: "We utilize parts.", level: "simple" });
    expect(created.status).toBe(201);
    const jobId = created.body.data.id as string;

    // Wait for completion (fake-free: default HttpAiClient → ai-service may
    // be down → job fails with ai_unavailable; either terminal state is fine
    // for persistence checks).
    let job: Record<string, unknown> | null = null;
    for (let i = 0; i < 60; i++) {
      const res = await request(app).get(`/api/v1/jobs/${jobId}`).set(auth(user.token));
      job = res.body.data;
      if (job && job.status !== "pending" && job.status !== "processing") break;
      await new Promise((r) => setTimeout(r, 100));
    }
    expect(job).toBeTruthy();
    expect(["completed", "failed"]).toContain(job!.status);
    expect(job!.inputOptions).toMatchObject({ level: "simple" });

    // Round-trip through a fresh query (JSONB parsed back to object).
    const row = await pool!.query(
      `select input_options, result, error_code from ai_jobs where id = $1`,
      [jobId]
    );
    expect(row.rows[0]!.input_options).toMatchObject({ level: "simple" });
  }, 20_000);

  it("cascades deletes: removing a board removes its items", async (ctx) => {
    guard(ctx);
    const app = createApp({ config, repos });
    const user = await registerUser(app, { email: "cascade@test.dev" });

    const board = await request(app)
      .post("/api/v1/communication/boards")
      .set(auth(user.token))
      .send({ title: "Cascade" });
    const boardId = board.body.data.id as string;
    await request(app)
      .post(`/api/v1/communication/boards/${boardId}/items`)
      .set(auth(user.token))
      .send({ label: "X", symbol: "⭐" });

    const del = await request(app)
      .delete(`/api/v1/communication/boards/${boardId}`)
      .set(auth(user.token));
    expect(del.status).toBe(200);

    const items = await pool!.query(
      `select count(*)::int as n from board_items where board_id = $1`,
      [boardId]
    );
    expect(items.rows[0]!.n).toBe(0);
  }, 20_000);
});

describe("row level security (role authenticated)", () => {
  it("scopes reads, blocks foreign writes, allows own writes", async (ctx) => {
    guard(ctx);

    // Seed as superuser/service role.
    const aliceId = "usr_rls_alice";
    const bobId = "usr_rls_bob";
    await pool!.query(
      `insert into profiles (id, email, display_name) values
         ($1, 'rls-alice@test.dev', 'RLS Alice'),
         ($2, 'rls-bob@test.dev', 'RLS Bob')
       on conflict (id) do nothing`,
      [aliceId, bobId]
    );
    await pool!.query(
      `insert into communication_boards (id, user_id, title) values
         ('brd_rls_a', $1, 'A board'),
         ('brd_rls_b', $2, 'B board')
       on conflict (id) do nothing`,
      [aliceId, bobId]
    );

    const client = await pool!.connect();
    try {
      await client.query("begin");
      await client.query("set role authenticated");
      await client.query(`select set_config('request.jwt.claim.sub', $1, true)`, [
        aliceId,
      ]);

      // 1. Reads are scoped to auth.uid().
      const boards = await client.query<{ id: string }>(
        `select id from communication_boards`
      );
      expect(boards.rows.map((r) => r.id)).toEqual(["brd_rls_a"]);

      const profiles = await client.query<{ id: string }>(
        `select id from profiles order by id`
      );
      expect(profiles.rows.map((r) => r.id)).toEqual([aliceId]);

      // 2. INSERT with another user's id violates WITH CHECK.
      //    (savepoint: a failed statement aborts the transaction in PG)
      await client.query("savepoint rls_probe");
      await expect(
        client.query(
          `insert into communication_boards (id, user_id, title)
           values ('brd_rls_evil', $1, 'evil')`,
          [bobId]
        )
      ).rejects.toThrow(/row-level security/);
      await client.query("rollback to savepoint rls_probe");

      // 3. UPDATE/DELETE on foreign rows affect 0 rows.
      const upd = await client.query(
        `update communication_boards set title = 'hacked' where id = 'brd_rls_b'`
      );
      expect(upd.rowCount).toBe(0);
      const del = await client.query(
        `delete from communication_boards where id = 'brd_rls_b'`
      );
      expect(del.rowCount).toBe(0);

      // 4. Own-row insert works.
      const own = await client.query(
        `insert into communication_boards (id, user_id, title)
         values ('brd_rls_a2', $1, 'A board 2') returning id`,
        [aliceId]
      );
      expect(own.rowCount).toBe(1);

      await client.query("rollback"); // discard test rows + role change
    } finally {
      try {
        await client.query("reset role");
      } catch {
        // transaction already rolled back — role reset happens on release
      }
      client.release();
    }

    // Cleanup seeded rows (service role).
    await pool!.query(`delete from communication_boards where id like 'brd_rls_%'`);
    await pool!.query(`delete from profiles where id like 'usr_rls_%'`);
  }, 20_000);
});

describe("storage & backup status", () => {
  it("local storage provider saves, reads and removes bytes", async (ctx) => {
    guard(ctx);
    const dir = await mkdtemp(join(tmpdir(), "ab-storage-"));
    try {
      const storage = new LocalStorageProvider(dir);
      const tmp = join(dir, "incoming.bin");
      const { writeFile } = await import("node:fs/promises");
      await writeFile(tmp, "hello-bytes");

      const path = await storage.save("usr_storage", {
        id: "file_1",
        originalName: "note.txt",
        mimeType: "text/plain",
        tmpPath: tmp,
      });
      expect(path).toContain("usr_storage");
      const read = await storage.read(path);
      expect(read.toString()).toBe("hello-bytes");
      await storage.remove(path);
      await expect(storage.read(path)).rejects.toThrow();
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  it("FileService validates and persists through the storage provider", async (ctx) => {
    guard(ctx);
    const dir = await mkdtemp(join(tmpdir(), "ab-fs-"));
    try {
      const storage = new LocalStorageProvider(dir);
      const service = new FileService(repos, storage);
      const app = createApp({ config, repos, storage });
      const user = await registerUser(app, { email: "storage-db@test.dev" });
      const record = await (async () => {
        const tmp = join(dir, "up.png");
        const { writeFile } = await import("node:fs/promises");
        await writeFile(tmp, "png-bytes");
        const userRecord = await repos.users.findById(user.id);
        return service.store(userRecord!, "image", {
          originalname: "up.png",
          mimetype: "image/png",
          size: 9,
          path: tmp,
        });
      })();
      expect(record.storagePath).toContain("usr_");
      expect(record.processingStatus).toBe("pending");

      // Oversize rejected.
      await expect(
        service.store((await repos.users.findById(user.id))!, "image", {
          originalname: "big.png",
          mimetype: "image/png",
          size: 11 * 1024 * 1024,
          path: join(dir, "missing.png"),
        })
      ).rejects.toMatchObject({ status: 413 });
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  it("backup status never claims active backups", async (ctx) => {
    guard(ctx);

    // Configured database, no backup provider → not_configured + honest note.
    const app = createApp({ config: { ...config, backupProvider: undefined }, repos });
    const demo = await loginDemo(app);
    const res = await request(app)
      .get("/api/v1/admin/backup-status")
      .set(auth(demo.token));
    expect(res.status).toBe(200);
    expect(res.body.data.database.engine).toBe("postgresql");
    expect(res.body.data.backups.status).toBe("not_configured");
    expect(res.body.data.backups.verified).toBe(false);
    expect(res.body.data.backups.note).toMatch(/NOT active/i);

    // Provider referenced but unverified → configured_unverified, still false.
    const app2 = createApp({
      config: { ...config, backupProvider: "supabase-pitr" },
      repos,
    });
    const demo2 = await loginDemo(app2);
    const res2 = await request(app2)
      .get("/api/v1/admin/backup-status")
      .set(auth(demo2.token));
    expect(res2.body.data.backups.status).toBe("configured_unverified");
    expect(res2.body.data.backups.verified).toBe(false);
    expect(res2.body.data.backups.lastVerifiedAt).toBeNull();
    expect(res2.body.data.backups.note).toMatch(/NOT been verified/i);
  }, 20_000);

  it("backup status requires admin role", async (ctx) => {
    guard(ctx);
    const app = createApp({ config, repos });
    const user = await registerUser(app, { email: "notadmin@test.dev" });
    const res = await request(app)
      .get("/api/v1/admin/backup-status")
      .set(auth(user.token));
    expect(res.status).toBe(403);
  }, 20_000);
});
