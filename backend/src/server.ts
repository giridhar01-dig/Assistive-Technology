/**
 * Backend entry point. Loads env config, builds the app and listens.
 *
 * Required env (production): JWT_SECRET.
 * Optional: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY (switches auth to
 * Supabase), AI_SERVICE_URL, CORS_ORIGINS, PORT — see .env.example.
 */

import type { Pool } from "pg";
import { loadConfig } from "./config/env";
import { createApp } from "./app";
import { runMigrations } from "./db/migrate";
import type { AuthService } from "./services/auth";
import type { Repositories } from "./repositories/interfaces";

async function main(): Promise<void> {
  const config = loadConfig();
  const app = createApp({ config });

  const services = app.locals.services as
    | { auth?: AuthService; repos?: Repositories }
    | undefined;

  // Phase 3: apply migrations (idempotent), then seed demo data when the
  // database is empty (development only — no-op for the in-memory store).
  const pool = (services?.repos as { pool?: Pool } | undefined)?.pool;
  if (config.databaseUrl && pool) {
    const result = await runMigrations(pool);
    console.log(
      `[accessbridge-api] migrations applied: ${result.applied.length}, already present: ${result.skipped.length}`
    );
    await services?.repos?.seedDemoDataIfEmpty();
  }

  // Seed demo credentials for the local provider (no-op for Supabase).
  await services?.auth?.ensureSeeded();

  const storageName =
    (app.locals.services as { storage?: { name: string } } | undefined)?.storage
      ?.name ?? "local";
  const server = app.listen(config.port, "0.0.0.0", () => {
    console.log(
      `[accessbridge-api] listening on :${config.port} (env=${config.nodeEnv}, auth=${config.authProvider}, db=${config.databaseUrl ? "postgresql" : "in-memory"}, storage=${storageName})`
    );
  });

  const shutdown = () => {
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(1), 5000).unref();
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

main().catch((err) => {
  console.error("[accessbridge-api] failed to start:", err);
  process.exit(1);
});
