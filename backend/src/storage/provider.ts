/**
 * Storage provider abstraction (Phase 3).
 *
 *  - LocalStorageProvider  — TEMPORARY dev fallback: files on local disk
 *    under `UPLOADS_DIR/<userId>/<fileId><ext>` (Phase 2 behavior).
 *  - SupabaseStorageProvider — PRIVATE bucket (never public): objects are
 *    stored under `<userId>/<fileId><ext>` so RLS policies
 *    (migrations/003_storage.sql) scope access to the owning user.
 *
 * The provider returns an opaque `storagePath` persisted on
 * uploaded_files.storage_path; nothing else in the app knows where bytes
 * live.
 */

import { mkdir, readFile, rename, unlink, copyFile } from "node:fs/promises";
import { extname, join } from "node:path";

/** `.<alphanumeric>{1,10}` (lowercased) or "" — never path separators. */
function safeExt(originalName: string): string {
  const raw = extname(originalName).toLowerCase();
  return /^\.[a-z0-9]{1,10}$/.test(raw) ? raw : "";
}
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { AppConfig } from "../config/env";

export interface FileToStore {
  id: string;
  originalName: string;
  mimeType: string;
  /** Absolute path of the multer temp file to persist. */
  tmpPath: string;
}

export interface StorageProvider {
  readonly name: "local" | "supabase";
  save(userId: string, file: FileToStore): Promise<string>;
  read(storagePath: string): Promise<Buffer>;
  remove(storagePath: string): Promise<void>;
}

/* ------------------------------------------------------------- local (TEMP) */

export class LocalStorageProvider implements StorageProvider {
  readonly name = "local" as const;

  constructor(private readonly uploadsDir: string) {}

  async save(userId: string, file: FileToStore): Promise<string> {
    const ext = safeExt(file.originalName);
    const dir = join(this.uploadsDir, userId);
    await mkdir(dir, { recursive: true });
    const target = join(dir, `${file.id}${ext}`);
    try {
      await rename(file.tmpPath, target);
    } catch {
      // Cross-device or missing temp file: copy fallback.
      await copyFile(file.tmpPath, target);
      await unlink(file.tmpPath).catch(() => undefined);
    }
    return target;
  }

  async read(storagePath: string): Promise<Buffer> {
    return readFile(storagePath);
  }

  async remove(storagePath: string): Promise<void> {
    await unlink(storagePath).catch(() => undefined);
  }
}

/* ----------------------------------------------------- supabase (private) */

export class SupabaseStorageProvider implements StorageProvider {
  readonly name = "supabase" as const;

  constructor(
    private readonly client: SupabaseClient,
    private readonly bucket: string
  ) {}

  async save(userId: string, file: FileToStore): Promise<string> {
    const ext = safeExt(file.originalName);
    const key = `${userId}/${file.id}${ext}`;
    const bytes = await readFile(file.tmpPath);
    const { error } = await this.client.storage
      .from(this.bucket)
      .upload(key, bytes, { contentType: file.mimeType, upsert: false });
    // Temp file is no longer needed either way.
    await unlink(file.tmpPath).catch(() => undefined);
    if (error) {
      throw new Error(`Supabase Storage upload failed: ${error.message}`);
    }
    // Object keys are relative to the bucket — private by default.
    return key;
  }

  async read(storagePath: string): Promise<Buffer> {
    const { data, error } = await this.client.storage
      .from(this.bucket)
      .download(storagePath);
    if (error || !data) {
      throw new Error(
        `Supabase Storage download failed: ${error?.message ?? "not found"}`
      );
    }
    const buf = Buffer.from(await data.arrayBuffer());
    return buf;
  }

  async remove(storagePath: string): Promise<void> {
    const { error } = await this.client.storage
      .from(this.bucket)
      .remove([storagePath]);
    if (error) {
      throw new Error(`Supabase Storage remove failed: ${error.message}`);
    }
  }
}

/* ------------------------------------------------------------------ factory */

export function createStorageProvider(
  config: AppConfig,
  supabase?: SupabaseClient
): StorageProvider {
  if (config.storageProvider === "supabase") {
    if (supabase && config.supabaseUrl && config.supabaseServiceRoleKey) {
      return new SupabaseStorageProvider(supabase, config.storageBucket);
    }
    if (config.supabaseUrl && config.supabaseServiceRoleKey) {
      return new SupabaseStorageProvider(
        createClient(config.supabaseUrl, config.supabaseServiceRoleKey),
        config.storageBucket
      );
    }
    console.warn(
      "[storage] STORAGE_PROVIDER=supabase requires SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY — falling back to local disk (temporary)."
    );
  }
  return new LocalStorageProvider(config.uploadsDir);
}
