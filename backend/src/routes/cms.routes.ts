import { Router } from "express";
import type { Repositories } from "../repositories/interfaces";
import type { AuthProvider } from "../services/auth-provider";
import type { CmsService } from "../services/cms-service";
import type { FileService } from "../services/file-service";
import type { Multer } from "../middleware/upload";
import { createRequireAuth, requireRole } from "../middleware/auth";
import { validateBody } from "../middleware/validate";
import { createCmsController } from "../controllers/cms.controller";
import {
  cmsArticleUpsertSchema,
  cmsCampaignUpsertSchema,
  cmsReferenceUpsertSchema,
  cmsResourceUpsertSchema,
  cmsTechnologyUpsertSchema,
  cmsWorkflowTransitionSchema,
  contentFeedbackModerateSchema,
} from "../validators/schemas";

export function createCmsRoutes(deps: {
  authProvider: AuthProvider;
  repos: Repositories;
  cms: CmsService;
  files: FileService;
  upload: Multer;
}): Router {
  const router = Router();
  const requireAuth = createRequireAuth(deps);
  const requireAdmin = requireRole("admin");
  const controller = createCmsController(deps.repos, deps.cms, deps.files);

  router.use(requireAuth, requireAdmin);

  router.get("/overview", (req, res, next) => {
    controller.overview(req, res).catch(next);
  });

  // Assistive technologies CRUD
  router.get("/technologies", (req, res, next) => {
    controller.listTechnologies(req, res).catch(next);
  });
  router.post("/technologies", validateBody(cmsTechnologyUpsertSchema), (req, res, next) => {
    controller.createTechnology(req, res).catch(next);
  });
  router.patch("/technologies/:id", validateBody(cmsTechnologyUpsertSchema.partial()), (req, res, next) => {
    controller.updateTechnology(req, res).catch(next);
  });
  router.delete("/technologies/:id", (req, res, next) => {
    controller.deleteTechnology(req, res).catch(next);
  });

  // Educational articles CRUD
  router.get("/articles", (req, res, next) => {
    controller.listArticles(req, res).catch(next);
  });
  router.post("/articles", validateBody(cmsArticleUpsertSchema), (req, res, next) => {
    controller.createArticle(req, res).catch(next);
  });
  router.patch("/articles/:id", validateBody(cmsArticleUpsertSchema.partial()), (req, res, next) => {
    controller.updateArticle(req, res).catch(next);
  });
  router.delete("/articles/:id", (req, res, next) => {
    controller.deleteArticle(req, res).catch(next);
  });

  // Government & support resources CRUD
  router.get("/resources", (req, res, next) => {
    controller.listResources(req, res).catch(next);
  });
  router.post("/resources", validateBody(cmsResourceUpsertSchema), (req, res, next) => {
    controller.createResource(req, res).catch(next);
  });
  router.patch("/resources/:id", validateBody(cmsResourceUpsertSchema.partial()), (req, res, next) => {
    controller.updateResource(req, res).catch(next);
  });
  router.delete("/resources/:id", (req, res, next) => {
    controller.deleteResource(req, res).catch(next);
  });

  // Awareness campaigns CRUD
  router.get("/campaigns", (req, res, next) => {
    controller.listCampaigns(req, res).catch(next);
  });
  router.post("/campaigns", validateBody(cmsCampaignUpsertSchema), (req, res, next) => {
    controller.createCampaign(req, res).catch(next);
  });
  router.patch("/campaigns/:id", validateBody(cmsCampaignUpsertSchema.partial()), (req, res, next) => {
    controller.updateCampaign(req, res).catch(next);
  });
  router.delete("/campaigns/:id", (req, res, next) => {
    controller.deleteCampaign(req, res).catch(next);
  });

  // Research references
  router.get("/references", (req, res, next) => {
    controller.listReferences(req, res).catch(next);
  });
  router.post("/references", validateBody(cmsReferenceUpsertSchema), (req, res, next) => {
    controller.upsertReference(req, res).catch(next);
  });

  // Editorial verification workflow & audit log
  router.get("/reviews", (req, res, next) => {
    controller.listReviews(req, res).catch(next);
  });
  router.post("/workflow/transition", validateBody(cmsWorkflowTransitionSchema), (req, res, next) => {
    controller.transitionWorkflow(req, res).catch(next);
  });

  // Visitor feedback moderation
  router.get("/feedback", (req, res, next) => {
    controller.listFeedback(req, res).catch(next);
  });
  router.patch("/feedback/:id", validateBody(contentFeedbackModerateSchema), (req, res, next) => {
    controller.moderateFeedback(req, res).catch(next);
  });

  // Approved media upload (PNG/JPEG/WebP, 10 MB max via FileService)
  router.post("/media", deps.upload.single("file"), (req, res, next) => {
    controller.uploadMedia(req, res).catch(next);
  });

  return router;
}
