/**
 * Typed environment configuration.
 * Secrets are read from the environment only — never hardcoded.
 * In development a random JWT secret is generated per process (sessions
 * do not survive restarts) and a warning is printed.
 */

import { randomBytes } from "node:crypto";

export interface AppConfig {
  nodeEnv: "development" | "test" | "production";
  port: number;
  corsOrigins: string[];
  jwtSecret: string;
  jwtExpiresIn: string; // e.g. "24h"
  authProvider: "local" | "supabase";
  supabaseUrl?: string;
  supabaseServiceRoleKey?: string;
  supabaseJwtSecret?: string;
  aiServiceUrl: string;
  aiTimeoutMs: number;
  uploadsDir: string;
  rateLimit: { windowMs: number; max: number };
  authRateLimit: { windowMs: number; max: number };
  /** Dev/test helper: allows ?simulateFailure job flags. */
  allowAiSimulation: boolean;
  /** Dev/test helper: enables POST /dev/reset-demo. */
  allowDemoReset: boolean;
  /** Phase 3: PostgreSQL connection (Supabase pooler or local). */
  databaseUrl?: string;
  /** Phase 3: object storage backend for uploads. */
  storageProvider: "local" | "supabase";
  storageBucket: string;
  /** Backup provider label from env — NEVER implies verification. */
  backupProvider?: string;
  /** Behind a reverse proxy: trust X-Forwarded-* for client IPs (rate limits). */
  trustProxy: boolean;
}

export function loadConfig(): AppConfig {
  const nodeEnv = (process.env.NODE_ENV ?? "development") as AppConfig["nodeEnv"];

  let jwtSecret = process.env.JWT_SECRET ?? "";
  if (!jwtSecret) {
    if (nodeEnv === "production") {
      throw new Error("JWT_SECRET is required in production");
    }
    // Random per boot: dev sessions invalidate on restart (by design —
    // never ship a hardcoded secret).
    jwtSecret = randomBytes(32).toString("hex");
    console.warn(
      "[config] JWT_SECRET not set — generated an ephemeral development secret. Sessions will not survive a restart."
    );
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const hasSupabase = Boolean(supabaseUrl && supabaseServiceRoleKey);

  return {
    nodeEnv,
    port: Number(process.env.PORT ?? 4000),
    corsOrigins: (process.env.CORS_ORIGINS ?? "http://localhost:3000")
      .split(",")
      .map((origin) => origin.trim())
      .filter(Boolean),
    jwtSecret,
    jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? "24h",
    authProvider: hasSupabase ? "supabase" : "local",
    supabaseUrl,
    supabaseServiceRoleKey,
    supabaseJwtSecret: process.env.SUPABASE_JWT_SECRET,
    aiServiceUrl: process.env.AI_SERVICE_URL ?? "http://localhost:8000",
    aiTimeoutMs: Number(process.env.AI_TIMEOUT_MS ?? 30_000),
    uploadsDir: process.env.UPLOADS_DIR ?? ".data/uploads",
    rateLimit: {
      windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS ?? 15 * 60 * 1000),
      max: Number(process.env.RATE_LIMIT_MAX ?? 300),
    },
    authRateLimit: {
      windowMs: Number(process.env.AUTH_RATE_LIMIT_WINDOW_MS ?? 15 * 60 * 1000),
      max: Number(process.env.AUTH_RATE_LIMIT_MAX ?? 30),
    },
    allowAiSimulation:
      nodeEnv !== "production" && process.env.ALLOW_AI_SIMULATION !== "false",
    allowDemoReset:
      nodeEnv !== "production" && process.env.ALLOW_DEMO_RESET !== "false",
    databaseUrl: process.env.DATABASE_URL || undefined,
    storageProvider:
      process.env.STORAGE_PROVIDER === "supabase" ? "supabase" : "local",
    storageBucket: process.env.STORAGE_BUCKET ?? "accessbridge-uploads",
    backupProvider: process.env.BACKUP_PROVIDER || undefined,
    trustProxy: process.env.TRUST_PROXY === "true",
  };
}
