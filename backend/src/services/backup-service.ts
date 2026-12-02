/**
 * Backup status reporting — HONEST BY CONSTRUCTION.
 *
 * This service never claims backups are active. It reports:
 *   - "not_configured"  when no backup provider env is set, or
 *   - "configured_unverified" when BACKUP_PROVIDER is set but nothing
 *     in this environment has verified it,
 * and always `verified: false` unless an out-of-band verification
 * (scripts/verify-backup.sh) has produced proof — which this process
 * does not have.
 *
 * See docs/BACKUPS.md for provider setup and the verification script.
 */

import type { AppConfig } from "../config/env";
import type { Repositories } from "../repositories/interfaces";

export interface BackupStatus {
  database: {
    configured: boolean;
    /** Which persistence is backing the app right now. */
    engine: "postgresql" | "in-memory";
  };
  backups: {
    status: "not_configured" | "configured_unverified";
    provider: string | null;
    verified: boolean;
    lastVerifiedAt: string | null;
    note: string;
  };
}

export function getBackupStatus(
  config: AppConfig,
  repos: Repositories
): BackupStatus {
  // Engine reflects the ACTUAL repository in use, not just env config.
  const engine: "postgresql" | "in-memory" = (repos as { pool?: unknown }).pool
    ? "postgresql"
    : "in-memory";
  const configured = engine === "postgresql";
  const provider = config.backupProvider ?? null;

  const database = { configured, engine };

  if (!configured) {
    return {
      database,
      backups: {
        status: "not_configured",
        provider: null,
        verified: false,
        lastVerifiedAt: null,
        note:
          "No database is configured — data lives in temporary in-memory storage and is lost on restart. Backups are NOT active.",
      },
    };
  }

  if (!provider) {
    return {
      database,
      backups: {
        status: "not_configured",
        provider: null,
        verified: false,
        lastVerifiedAt: null,
        note:
          "A database is configured but no backup provider is. Backups are NOT active. Configure a provider (e.g. Supabase PITR or scheduled pg_dump) and run scripts/verify-backup.sh to verify.",
      },
    };
  }

  return {
    database,
    backups: {
      status: "configured_unverified",
      provider,
      verified: false, // never true without verification proof
      lastVerifiedAt: null,
      note: `Backup provider "${provider}" is referenced by configuration but has NOT been verified from this environment. Do not assume backups are running — run scripts/verify-backup.sh and record the result.`,
    },
  };
}
