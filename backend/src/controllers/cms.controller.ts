/**
 * Admin CMS & Fact-Verification Workflow controller.
 * All routes using this controller require `requireAuth` + `requireRole("admin")`.
 */

import type { Request, Response } from "express";
import type { Repositories } from "../repositories/interfaces";
import type { CmsService } from "../services/cms-service";
import type { FileService } from "../services/file-service";
import type { ContentReviewRecord } from "../types";
import { ApiError } from "../utils/errors";
import { ok } from "../utils/responses";

export function createCmsController(
  repos: Repositories,
  cms: CmsService,
  files: FileService
) {
  return {
    async overview(_req: Request, res: Response): Promise<void> {
      ok(res, await cms.getOverview());
    },

    async listTechnologies(_req: Request, res: Response): Promise<void> {
      ok(res, await repos.knowledge.listTechnologies({ includeAllStatuses: true }));
    },
    async createTechnology(req: Request, res: Response): Promise<void> {
      ok(res, await cms.createTechnology(req.user!, req.body), 201);
    },
    async updateTechnology(req: Request, res: Response): Promise<void> {
      ok(res, await cms.updateTechnology(req.user!, req.params.id!, req.body));
    },
    async deleteTechnology(req: Request, res: Response): Promise<void> {
      await cms.deleteTechnology(req.params.id!);
      ok(res, { deleted: true });
    },

    async listArticles(_req: Request, res: Response): Promise<void> {
      ok(res, await repos.knowledge.listArticles({ includeAllStatuses: true }));
    },
    async createArticle(req: Request, res: Response): Promise<void> {
      ok(res, await cms.createArticle(req.user!, req.body), 201);
    },
    async updateArticle(req: Request, res: Response): Promise<void> {
      ok(res, await cms.updateArticle(req.user!, req.params.id!, req.body));
    },
    async deleteArticle(req: Request, res: Response): Promise<void> {
      await cms.deleteArticle(req.params.id!);
      ok(res, { deleted: true });
    },

    async listResources(_req: Request, res: Response): Promise<void> {
      ok(res, await repos.knowledge.listResources({ includeAllStatuses: true }));
    },
    async createResource(req: Request, res: Response): Promise<void> {
      ok(res, await cms.createResource(req.user!, req.body), 201);
    },
    async updateResource(req: Request, res: Response): Promise<void> {
      ok(res, await cms.updateResource(req.user!, req.params.id!, req.body));
    },
    async deleteResource(req: Request, res: Response): Promise<void> {
      await cms.deleteResource(req.params.id!);
      ok(res, { deleted: true });
    },

    async listCampaigns(_req: Request, res: Response): Promise<void> {
      ok(res, await repos.knowledge.listCampaigns({ includeAllStatuses: true }));
    },
    async createCampaign(req: Request, res: Response): Promise<void> {
      ok(res, await cms.createCampaign(req.user!, req.body), 201);
    },
    async updateCampaign(req: Request, res: Response): Promise<void> {
      ok(res, await cms.updateCampaign(req.user!, req.params.id!, req.body));
    },
    async deleteCampaign(req: Request, res: Response): Promise<void> {
      await cms.deleteCampaign(req.params.id!);
      ok(res, { deleted: true });
    },

    async listReferences(_req: Request, res: Response): Promise<void> {
      ok(res, await repos.knowledge.listReferences());
    },
    async upsertReference(req: Request, res: Response): Promise<void> {
      ok(res, await cms.upsertReference(req.body), 201);
    },

    async listReviews(req: Request, res: Response): Promise<void> {
      const entityType =
        typeof req.query.entityType === "string"
          ? (req.query.entityType as ContentReviewRecord["entityType"])
          : undefined;
      const entityId =
        typeof req.query.entityId === "string" ? req.query.entityId : undefined;
      ok(res, await repos.knowledge.listReviews({ entityType, entityId }));
    },

    async transitionWorkflow(req: Request, res: Response): Promise<void> {
      ok(res, await cms.transitionWorkflow(req.user!, req.body));
    },

    async listFeedback(_req: Request, res: Response): Promise<void> {
      ok(res, await repos.knowledge.listContentFeedback());
    },
    async moderateFeedback(req: Request, res: Response): Promise<void> {
      ok(res, await cms.moderateFeedback(req.params.id!, req.body));
    },

    async uploadMedia(req: Request, res: Response): Promise<void> {
      const file = req.file;
      if (!file) {
        throw ApiError.badRequest(
          "missing_file",
          "Attach an approved image (PNG, JPEG, WebP) or video (MP4, WebM)",
          {
            file: "No media file received",
          }
        );
      }
      const kind =
        file.mimetype === "video/mp4" || file.mimetype === "video/webm"
          ? "video"
          : "image";
      const stored = await files.store(req.user!, kind, file);
      ok(res, stored, 201);
    },
  };
}
