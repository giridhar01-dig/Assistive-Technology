/**
 * AI job service — async long-running job lifecycle:
 *   pending → processing → completed | failed | cancelled
 *
 * - create() persists a pending job and schedules processing without
 *   blocking the HTTP response.
 * - Processing calls the AiClient (FastAPI) with a timeout; timeouts,
 *   provider failures and invalid responses map to failed jobs with
 *   stable errorCode values.
 * - cancel() is race-safe: a job already in a terminal state cannot be
 *   cancelled, and a completion that lands after cancellation does not
 *   overwrite the cancelled status.
 * - Ownership is enforced by services reading jobs for req.user only;
 *   cross-user access returns 404 (no existence leak).
 */

import type { Repositories } from "../repositories/interfaces";
import { ApiError } from "../utils/errors";
import { newId } from "../utils/ids";
import type {
  AiJob,
  AiJobResult,
  AssistantModule,
  ProcessingStatus,
  TaskType,
  UploadedFile,
  UserRecord,
} from "../types";
import type { AiClient } from "../ai/client";
import { AiError } from "../ai/client";

const TERMINAL: ReadonlySet<ProcessingStatus> = new Set([
  "completed",
  "failed",
  "cancelled",
]);

export interface CreateJobInput {
  module: AssistantModule;
  taskType: TaskType;
  fileId?: string;
  sourceText?: string;
  inputOptions?: Record<string, unknown>;
  simulateFailure?: boolean;
}

export class JobService {
  constructor(
    private readonly repos: Repositories,
    private readonly ai: AiClient,
    private readonly aiTimeoutMs: number,
    private readonly allowSimulation: boolean
  ) {}

  async create(user: UserRecord, input: CreateJobInput): Promise<AiJob> {
    const file = input.fileId
      ? await this.ownedFile(user, input.fileId)
      : undefined;

    const job: AiJob = {
      id: newId("job"),
      userId: user.id,
      fileId: file?.id,
      module: input.module,
      taskType: input.taskType,
      status: "pending",
      inputOptions: {
        ...(input.inputOptions ?? {}),
        ...(input.simulateFailure && this.allowSimulation
          ? { simulateFailure: true }
          : {}),
      },
      result: null,
      errorCode: null,
      createdAt: new Date().toISOString(),
      completedAt: null,
    };
    await this.repos.jobs.create(job);

    // Schedule processing on the next tick so the HTTP response is
    // serialized while the job is still `pending` (deterministic).
    setImmediate(() => {
      void this.process(job.id, file, input);
    });

    return job;
  }

  async getOwned(user: UserRecord, jobId: string): Promise<AiJob> {
    const job = await this.repos.jobs.findById(jobId);
    // 404 (not 403) for foreign jobs: avoids leaking existence.
    if (!job || job.userId !== user.id) {
      throw ApiError.notFound("job_not_found", "AI job not found");
    }
    return job;
  }

  async list(
    user: UserRecord,
    opts: { module?: string; limit?: number } = {}
  ): Promise<AiJob[]> {
    return this.repos.jobs.listByUser(user.id, opts);
  }

  async cancel(user: UserRecord, jobId: string): Promise<AiJob> {
    const job = await this.getOwned(user, jobId);
    if (TERMINAL.has(job.status)) {
      throw ApiError.conflict(
        "invalid_state",
        "Only pending or processing jobs can be cancelled"
      );
    }
    return this.repos.jobs.update(job.id, {
      status: "cancelled",
      completedAt: new Date().toISOString(),
    });
  }

  private async ownedFile(user: UserRecord, fileId: string): Promise<UploadedFile> {
    const file = await this.repos.files.findById(fileId);
    if (!file || file.userId !== user.id) {
      throw ApiError.notFound("file_not_found", "Uploaded file not found");
    }
    return file;
  }

  private async process(
    jobId: string,
    file: UploadedFile | undefined,
    input: CreateJobInput
  ): Promise<void> {
    const markProcessing = async (): Promise<AiJob | null> => {
      const current = await this.repos.jobs.findById(jobId);
      if (!current || TERMINAL.has(current.status)) return null; // cancelled meanwhile
      return this.repos.jobs.update(jobId, { status: "processing" });
    };

    try {
      const started = await markProcessing();
      if (!started) return;

      const simulate = Boolean(started.inputOptions.simulateFailure);
      const mode = (started.inputOptions.mode as "local" | "mock" | undefined) ?? "local";

      const result = await this.ai.run(
        {
          task: this.taskFor(input.taskType),
          file: file
            ? {
                path: file.storagePath,
                mimeType: file.mimeType,
                originalName: file.originalName,
              }
            : undefined,
          text: input.sourceText,
          level: input.inputOptions?.level as "simple" | "medium" | "detailed" | undefined,
          sentenceCount: input.inputOptions?.sentenceCount as number | undefined,
          mode,
          simulateFailure: simulate,
        },
        this.aiTimeoutMs
      );

      const payload: AiJobResult = {
        text: result.text,
        meta: result.meta,
        provider: result.provider,
      };

      // Race-safe completion: do not clobber a cancelled job.
      const current = await this.repos.jobs.findById(jobId);
      if (!current || current.status === "cancelled") return;
      await this.repos.jobs.update(jobId, {
        status: "completed",
        result: payload,
        completedAt: new Date().toISOString(),
      });
      if (file) {
        await this.repos.files.updateStatus(file.id, "completed");
      }
    } catch (err) {
      const current = await this.repos.jobs.findById(jobId);
      if (!current || current.status === "cancelled") return;
      const code =
        err instanceof AiError
          ? err.code
          : "internal_error";
      if (!(err instanceof AiError)) {
          console.error("[jobs] unexpected processing error", err);
      }
      await this.repos.jobs.update(jobId, {
        status: "failed",
        errorCode: code,
        completedAt: new Date().toISOString(),
      });
      if (file) {
        await this.repos.files.updateStatus(file.id, "failed");
      }
    }
  }

  private taskFor(taskType: TaskType): "describe" | "ocr" | "read" | "transcribe" | "simplify" | "summarize" {
    switch (taskType) {
      case "image-description":
        return "describe";
      case "ocr":
        return "ocr";
      case "pdf-read":
        return "read";
      case "transcription":
        return "transcribe";
      case "simplify":
        return "simplify";
      case "summarize":
        return "summarize";
    }
  }
}
