/**
 * File service — validates uploads and persists them through the
 * configured StorageProvider (local disk = TEMPORARY until Supabase
 * private storage is configured; see src/storage/provider.ts).
 * Validation mirrors frontend FILE_RULES:
 *   images: png/jpeg/webp ≤ 10 MB
 *   documents: pdf/txt ≤ 10 MB
 *   audio: mp3/wav/m4a/ogg ≤ 25 MB
 */

import type { Repositories } from "../repositories/interfaces";
import { ApiError } from "../utils/errors";
import { newId } from "../utils/ids";
import type { UploadedFile, UserRecord } from "../types";
import type { StorageProvider } from "../storage/provider";

export const FILE_RULES = {
  image: {
    mimeTypes: ["image/png", "image/jpeg", "image/webp"],
    extensions: [".png", ".jpg", ".jpeg", ".webp"],
    maxBytes: 10 * 1024 * 1024,
  },
  document: {
    mimeTypes: ["application/pdf", "text/plain"],
    extensions: [".pdf", ".txt"],
    maxBytes: 10 * 1024 * 1024,
  },
  audio: {
    mimeTypes: ["audio/mpeg", "audio/wav", "audio/x-m4a", "audio/mp4", "audio/ogg"],
    extensions: [".mp3", ".wav", ".m4a", ".ogg"],
    maxBytes: 25 * 1024 * 1024,
  },
  video: {
    mimeTypes: ["video/mp4", "video/webm"],
    extensions: [".mp4", ".webm"],
    maxBytes: 25 * 1024 * 1024,
  },
} as const;

export type FileKind = keyof typeof FILE_RULES;

export interface UploadedFileMeta {
  originalname: string;
  mimetype: string;
  size: number;
  path: string;
}

/** Extension used for validation/storage: strictly `.<alphanumeric>{1,10}`. */
export function safeExt(originalName: string): string {
  const raw = `.${(originalName.split(".").pop() ?? "").toLowerCase()}`;
  return /^\.[a-z0-9]{1,10}$/.test(raw) ? raw : "";
}

export class FileService {
  constructor(
    private readonly repos: Repositories,
    private readonly storage: StorageProvider
  ) {}

  get storageProviderName(): "local" | "supabase" {
    return this.storage.name;
  }

  async store(
    user: UserRecord,
    kind: FileKind,
    file: UploadedFileMeta
  ): Promise<UploadedFile> {
    const rules = FILE_RULES[kind];
    const ext = safeExt(file.originalname);

    const mimeTypes: readonly string[] = rules.mimeTypes;
    const extensions: readonly string[] = rules.extensions;
    // BOTH the sanitised extension and the declared MIME type must be
    // allowed — extension-only or mime-only checks are bypassable.
    const typeOk =
      mimeTypes.includes(file.mimetype) && extensions.includes(ext);
    if (!typeOk || !ext) {
      throw ApiError.unsupportedMedia(
        "unsupported_file_type",
        `Only ${rules.extensions.join(", ")} files are allowed for ${kind} uploads`,
        { file: `Allowed types: ${rules.extensions.join(", ")}` }
      );
    }
    if (file.size <= 0) {
      throw ApiError.badRequest("invalid_file", "Uploaded file is empty", {
        file: "File is empty",
      });
    }
    if (file.size > rules.maxBytes) {
      throw ApiError.payloadTooLarge(
        "file_too_large",
        `File exceeds the ${Math.round(rules.maxBytes / (1024 * 1024))} MB limit`
      );
    }

    const id = newId("file");
    const storagePath = await this.storage.save(user.id, {
      id,
      originalName: file.originalname,
      mimeType: file.mimetype,
      tmpPath: file.path,
    });

    const record: UploadedFile = {
      id,
      userId: user.id,
      originalName: file.originalname,
      storagePath,
      mimeType: file.mimetype,
      sizeBytes: file.size,
      processingStatus: "pending",
      createdAt: new Date().toISOString(),
    };
    return this.repos.files.create(record);
  }

  async getOwned(user: UserRecord, fileId: string): Promise<UploadedFile> {
    const file = await this.repos.files.findById(fileId);
    if (!file || file.userId !== user.id) {
      throw ApiError.notFound("file_not_found", "Uploaded file not found");
    }
    return file;
  }
}
