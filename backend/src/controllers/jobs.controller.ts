/** Cross-module AI job endpoints: retrieve any owned job, cancel, list. */

import type { Request, Response } from "express";
import type { JobService } from "../services/job-service";
import { ok } from "../utils/responses";

export function createJobsController(jobs: JobService) {
  return {
    async get(req: Request, res: Response): Promise<void> {
      ok(res, await jobs.getOwned(req.user!, req.params.jobId!));
    },
    async list(req: Request, res: Response): Promise<void> {
      const query = req.query as { module?: string; limit?: string };
      ok(
        res,
        await jobs.list(req.user!, {
          module: query.module,
          limit: query.limit ? Number(query.limit) : undefined,
        })
      );
    },
    async cancel(req: Request, res: Response): Promise<void> {
      ok(res, await jobs.cancel(req.user!, req.params.jobId!));
    },
  };
}
