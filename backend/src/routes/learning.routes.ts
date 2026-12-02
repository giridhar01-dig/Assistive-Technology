import { Router } from "express";
import type { Repositories } from "../repositories/interfaces";
import type { AuthProvider } from "../services/auth-provider";
import { createRequireAuth } from "../middleware/auth";
import { validateBody } from "../middleware/validate";
import { createLearningController } from "../controllers/learning.controller";
import { simplifySchema, summarizeSchema } from "../validators/schemas";
import type { JobService } from "../services/job-service";

export function createLearningRoutes(deps: {
  authProvider: AuthProvider;
  repos: Repositories;
  jobs: JobService;
}): Router {
  const router = Router();
  const requireAuth = createRequireAuth(deps);
  const controller = createLearningController(deps.jobs);

  router.post("/simplify", requireAuth, validateBody(simplifySchema), (req, res, next) => {
    controller.simplify(req, res).catch(next);
  });
  router.post("/summarize", requireAuth, validateBody(summarizeSchema), (req, res, next) => {
    controller.summarize(req, res).catch(next);
  });
  router.get("/jobs", requireAuth, (req, res, next) => {
    controller.listJobs(req, res).catch(next);
  });
  router.get("/jobs/:jobId", requireAuth, (req, res, next) => {
    controller.getJob(req, res).catch(next);
  });

  return router;
}
