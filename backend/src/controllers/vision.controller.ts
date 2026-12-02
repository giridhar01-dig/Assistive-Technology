/**
 * Vision module endpoints: file upload, image description / OCR / PDF
 * read job creation, and AI result retrieval.
 */

import type { Request, Response } from "express";
import type { FileService } from "../services/file-service";
import type { JobService } from "../services/job-service";
import { ok } from "../utils/responses";
import { ApiError } from "../utils/errors";

export function createVisionController(files: FileService, jobs: JobService) {
  return {
    async upload(req: Request, res: Response): Promise<void> {
      const file = req.file;
      if (!file) {
        throw ApiError.badRequest("missing_file", "Attach an image or document to upload", {
          file: "No file received",
        });
      }
      const kind = file.mimetype === "text/plain" || file.mimetype === "application/pdf"
        ? "document"
        : "image";
      const stored = await files.store(req.user!, kind, file);
      ok(res, stored, 201);
    },
    async describe(req: Request, res: Response): Promise<void> {
      const job = await jobs.create(req.user!, {
        module: "vision",
        taskType: "image-description",
        fileId: req.body.fileId,
        inputOptions: { simulateFailure: req.body.simulateFailure },
      });
      ok(res, job, 201);
    },
    async ocr(req: Request, res: Response): Promise<void> {
      const job = await jobs.create(req.user!, {
        module: "vision",
        taskType: "ocr",
        fileId: req.body.fileId,
        inputOptions: { simulateFailure: req.body.simulateFailure },
      });
      ok(res, job, 201);
    },
    async read(req: Request, res: Response): Promise<void> {
      const job = await jobs.create(req.user!, {
        module: "vision",
        taskType: "pdf-read",
        fileId: req.body.fileId,
        inputOptions: { simulateFailure: req.body.simulateFailure },
      });
      ok(res, job, 201);
    },
    async listJobs(req: Request, res: Response): Promise<void> {
      ok(res, await jobs.list(req.user!, { module: "vision" }));
    },
    async getJob(req: Request, res: Response): Promise<void> {
      ok(res, await jobs.getOwned(req.user!, req.params.jobId!));
    },
  };
}
