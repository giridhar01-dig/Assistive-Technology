/**
 * Migration runner — applies backend/migrations/*.sql in lexical order,
 * once each, tracked in schema_migrations (each file in its own
 * transaction). Idempotent: re-running applies only new files.
 *
 * CLI:  npm run db:migrate          (requires DATABASE_URL)
 * Code: await runMigrations(pool)
 */

import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import type { Pool } from "pg";

export function migrationsDir(): string {
  // Works from both src/db (tsx) and dist/db (compiled): ../../migrations
  return join(__dirname, "..", "..", "migrations");
}

export interface MigrateResult {
  applied: string[];
  skipped: string[];
}

export async function runMigrations(
  pool: Pool,
  dir: string = migrationsDir()
): Promise<MigrateResult> {
  const client = await pool.connect();
  const applied: string[] = [];
  const skipped: string[] = [];
  try {
    await client.query(`
      create table if not exists schema_migrations (
        name       text primary key,
        applied_at timestamptz not null default now()
      )
    `);

    const files = (await readdir(dir))
      .filter((f) => f.endsWith(".sql"))
      .sort();

    const done = await client.query<{ name: string }>(
      "select name from schema_migrations"
    );
    const doneSet = new Set(done.rows.map((r) => r.name));

    for (const file of files) {
      if (doneSet.has(file)) {
        skipped.push(file);
        continue;
      }
      const sql = await readFile(join(dir, file), "utf8");
      await client.query("begin");
      try {
        await client.query(sql);
        await client.query(
          "insert into schema_migrations (name) values ($1) on conflict do nothing",
          [file]
        );
        await client.query("commit");
        applied.push(file);
      } catch (err) {
        await client.query("rollback");
        throw new Error(
          `Migration ${file} failed: ${(err as Error).message}`
        );
      }
    }
  } finally {
    client.release();
  }
  return { applied, skipped };
}

/** CLI entry: migrate the database named by DATABASE_URL. */
async function main(): Promise<void> {
  const { default: pg } = await import("pg");
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error("DATABASE_URL is required (e.g. postgres://user:pass@host/db)");
    process.exit(1);
  }
  const pool = new pg.Pool({ connectionString: url });
  try {
    const result = await runMigrations(pool);
    console.log(
      `[migrate] applied: ${result.applied.length ? result.applied.join(", ") : "(none — up to date)"}`
    );
    if (result.skipped.length) {
      console.log(`[migrate] already applied: ${result.skipped.length} file(s)`);
    }
  } finally {
    await pool.end();
  }
}

// Run when invoked directly (tsx src/db/migrate.ts / node dist/db/migrate.js)
const isDirectRun =
  typeof require !== "undefined" && require.main === module;
if (isDirectRun) {
  main().catch((err: unknown) => {
    console.error("[migrate] failed:", err instanceof Error ? err.message : err);
    process.exit(1);
  });
}
