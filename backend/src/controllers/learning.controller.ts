/** Learning module: simplify / summarize jobs + result retrieval. */

import type { Request, Response } from "express";
import type { JobService } from "../services/job-service";
import { ok } from "../utils/responses";

export function createLearningController(jobs: JobService) {
  return {
    async simplify(req: Request, res: Response): Promise<void> {
      const job = await jobs.create(req.user!, {
        module: "learning",
        taskType: "simplify",
        sourceText: req.body.sourceText,
        inputOptions: {
          level: req.body.level ?? "simple",
          mode: req.body.mode ?? "local",
          simulateFailure: req.body.simulateFailure,
        },
      });
      ok(res, job, 201);
    },
    async summarize(req: Request, res: Response): Promise<void> {
      const job = await jobs.create(req.user!, {
        module: "learning",
        taskType: "summarize",
        sourceText: req.body.sourceText,
        inputOptions: {
          sentenceCount: req.body.sentenceCount,
          mode: req.body.mode ?? "local",
          simulateFailure: req.body.simulateFailure,
        },
      });
      ok(res, job, 201);
    },
    async listJobs(req: Request, res: Response): Promise<void> {
      ok(res, await jobs.list(req.user!, { module: "learning" }));
    },
    async getJob(req: Request, res: Response): Promise<void> {
      ok(res, await jobs.getOwned(req.user!, req.params.jobId!));
    },
  };
}
