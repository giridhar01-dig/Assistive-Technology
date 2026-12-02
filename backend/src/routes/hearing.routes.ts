import { Router } from "express";
import type { Repositories } from "../repositories/interfaces";
import type { AuthProvider } from "../services/auth-provider";
import { createRequireAuth } from "../middleware/auth";
import { validateBody } from "../middleware/validate";
import { createHearingController } from "../controllers/hearing.controller";
import { visionJobSchema } from "../validators/schemas";
import type { FileService } from "../services/file-service";
import type { JobService } from "../services/job-service";
import type { Multer } from "../middleware/upload";

export function createHearingRoutes(deps: {
  authProvider: AuthProvider;
  repos: Repositories;
  files: FileService;
  jobs: JobService;
  upload: Multer;
}): Router {
  const router = Router();
  const requireAuth = createRequireAuth(deps);
  const controller = createHearingController(deps.files, deps.jobs);

  router.post("/upload", requireAuth, deps.upload.single("file"), (req, res, next) => {
    controller.upload(req, res).catch(next);
  });
  router.post("/transcribe", requireAuth, validateBody(visionJobSchema), (req, res, next) => {
    controller.transcribe(req, res).catch(next);
  });
  router.get("/transcripts", requireAuth, (req, res, next) => {
    controller.listTranscripts(req, res).catch(next);
  });
  router.get("/transcripts/:jobId", requireAuth, (req, res, next) => {
    controller.getTranscript(req, res).catch(next);
  });

  return router;
}
