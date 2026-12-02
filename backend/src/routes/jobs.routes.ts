import { Router } from "express";
import type { Repositories } from "../repositories/interfaces";
import type { AuthProvider } from "../services/auth-provider";
import { createRequireAuth } from "../middleware/auth";
import { createJobsController } from "../controllers/jobs.controller";
import type { JobService } from "../services/job-service";

/** Cross-module job retrieval/cancellation (polling + cancel from any view). */
export function createJobsRoutes(deps: {
  authProvider: AuthProvider;
  repos: Repositories;
  jobs: JobService;
}): Router {
  const router = Router();
  const requireAuth = createRequireAuth(deps);
  const controller = createJobsController(deps.jobs);

  router.get("/", requireAuth, (req, res, next) => {
    controller.list(req, res).catch(next);
  });
  router.get("/:jobId", requireAuth, (req, res, next) => {
    controller.get(req, res).catch(next);
  });
  router.post("/:jobId/cancel", requireAuth, (req, res, next) => {
    controller.cancel(req, res).catch(next);
  });

  return router;
}
