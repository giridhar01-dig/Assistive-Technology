import { Router } from "express";
import type { AppConfig } from "../config/env";
import type { Repositories } from "../repositories/interfaces";
import type { AuthProvider } from "../services/auth-provider";
import { createRequireAuth } from "../middleware/auth";
import { validateBody } from "../middleware/validate";
import { createVisionController } from "../controllers/vision.controller";
import { visionJobSchema } from "../validators/schemas";
import type { FileService } from "../services/file-service";
import type { JobService } from "../services/job-service";
import type { Multer } from "../middleware/upload";

export function createVisionRoutes(deps: {
  authProvider: AuthProvider;
  repos: Repositories;
  files: FileService;
  jobs: JobService;
  upload: Multer;
  config: AppConfig;
}): Router {
  const router = Router();
  const requireAuth = createRequireAuth(deps);
  const controller = createVisionController(deps.files, deps.jobs);

  router.post("/upload", requireAuth, deps.upload.single("file"), (req, res, next) => {
    controller.upload(req, res).catch(next);
  });
  router.post("/describe", requireAuth, validateBody(visionJobSchema), (req, res, next) => {
    controller.describe(req, res).catch(next);
  });
  router.post("/ocr", requireAuth, validateBody(visionJobSchema), (req, res, next) => {
    controller.ocr(req, res).catch(next);
  });
  router.post("/read", requireAuth, validateBody(visionJobSchema), (req, res, next) => {
    controller.read(req, res).catch(next);
  });
  router.get("/jobs", requireAuth, (req, res, next) => {
    controller.listJobs(req, res).catch(next);
  });
  router.get("/jobs/:jobId", requireAuth, (req, res, next) => {
    controller.getJob(req, res).catch(next);
  });

  return router;
}
