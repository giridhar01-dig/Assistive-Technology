/**
 * Multer upload middleware. Files land in a temp directory; FileService
 * validates kind/size and moves them into per-user storage.
 * Max possible size is the audio limit (25 MB); per-kind limits are
 * enforced again in FileService.
 */

import multer from "multer";
import { mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
export type Multer = ReturnType<typeof multer>;

export function createUploader() {
  const tmpDir = join(tmpdir(), "accessbridge-uploads");
  mkdirSync(tmpDir, { recursive: true });

  return multer({
    dest: tmpDir,
    limits: { fileSize: 25 * 1024 * 1024, files: 1 },
  });
}
