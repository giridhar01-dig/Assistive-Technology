import { Router } from "express";
import type { Repositories } from "../repositories/interfaces";
import { validateBody } from "../middleware/validate";
import { createKnowledgeController } from "../controllers/knowledge.controller";
import { contentFeedbackCreateSchema } from "../validators/schemas";

export function createKnowledgeRoutes(deps: { repos: Repositories }): Router {
  const router = Router();
  const controller = createKnowledgeController(deps.repos);

  router.get("/categories", (req, res, next) => {
    controller.listCategories(req, res).catch(next);
  });
  router.get("/references", (req, res, next) => {
    controller.listReferences(req, res).catch(next);
  });
  router.get("/technologies", (req, res, next) => {
    controller.listTechnologies(req, res).catch(next);
  });
  router.get("/technologies/:slug", (req, res, next) => {
    controller.getTechnology(req, res).catch(next);
  });
  router.get("/articles", (req, res, next) => {
    controller.listArticles(req, res).catch(next);
  });
  router.get("/articles/:slug", (req, res, next) => {
    controller.getArticle(req, res).catch(next);
  });
  router.get("/resources", (req, res, next) => {
    controller.listResources(req, res).catch(next);
  });
  router.get("/campaigns", (req, res, next) => {
    controller.listCampaigns(req, res).catch(next);
  });
  router.post(
    "/feedback",
    validateBody(contentFeedbackCreateSchema),
    (req, res, next) => {
      controller.submitFeedback(req, res).catch(next);
    }
  );

  return router;
}
