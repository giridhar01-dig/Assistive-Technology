/** Hearing module endpoints: audio upload, transcription, transcript retrieval. */

import type { Request, Response } from "express";
import type { FileService } from "../services/file-service";
import type { JobService } from "../services/job-service";
import { ok } from "../utils/responses";
import { ApiError } from "../utils/errors";

export function createHearingController(files: FileService, jobs: JobService) {
  return {
    async upload(req: Request, res: Response): Promise<void> {
      const file = req.file;
      if (!file) {
        throw ApiError.badRequest("missing_file", "Attach an audio file to upload", {
          file: "No file received",
        });
      }
      const stored = await files.store(req.user!, "audio", file);
      ok(res, stored, 201);
    },
    async transcribe(req: Request, res: Response): Promise<void> {
      const job = await jobs.create(req.user!, {
        module: "hearing",
        taskType: "transcription",
        fileId: req.body.fileId,
        inputOptions: { simulateFailure: req.body.simulateFailure },
      });
      ok(res, job, 201);
    },
    async listTranscripts(req: Request, res: Response): Promise<void> {
      ok(res, await jobs.list(req.user!, { module: "hearing" }));
    },
    async getTranscript(req: Request, res: Response): Promise<void> {
      ok(res, await jobs.getOwned(req.user!, req.params.jobId!));
    },
  };
}
