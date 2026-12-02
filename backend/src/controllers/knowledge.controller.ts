/**
 * Public read & visitor feedback endpoints for:
 *  - Assistive Technology Hub (/knowledge/technologies…)
 *  - Disability Awareness & Inclusion Centre (/knowledge/articles…, /knowledge/campaigns)
 *  - Government & Institutional Support Resources (/knowledge/resources)
 *
 * Returns ONLY `published` items. Draft/fact-check/archived items are never
 * exposed here.
 */

import type { Request, Response } from "express";
import type { Repositories } from "../repositories/interfaces";
import type { EducationalArticle } from "../types";
import { ApiError } from "../utils/errors";
import { newId } from "../utils/ids";
import { ok } from "../utils/responses";

function strParam(v: unknown): string {
  return typeof v === "string" ? v.trim() : "";
}

export function createKnowledgeController(repos: Repositories) {
  return {
    async listCategories(_req: Request, res: Response): Promise<void> {
      ok(res, await repos.knowledge.listCategories());
    },

    async listReferences(_req: Request, res: Response): Promise<void> {
      ok(res, await repos.knowledge.listReferences());
    },

    async listTechnologies(req: Request, res: Response): Promise<void> {
      const q = strParam(req.query.q).toLowerCase();
      const category = strParam(req.query.category);
      const techType = strParam(req.query.techType);
      const costTier = strParam(req.query.costTier);
      const featured = strParam(req.query.featured);

      let items = await repos.knowledge.listTechnologies({ includeAllStatuses: false });

      if (category && category !== "all") {
        items = items.filter(
          (t) =>
            t.primaryCategory === category ||
            t.categories.includes(category as typeof t.primaryCategory)
        );
      }
      if (techType && techType !== "all") {
        items = items.filter((t) => t.techType === techType);
      }
      if (costTier && costTier !== "all") {
        items = items.filter((t) => t.costTier === costTier);
      }
      if (featured === "true") {
        items = items.filter((t) => t.featured);
      }
      if (q) {
        items = items.filter((t) => {
          const haystack = [
            t.name,
            t.shortDefinition,
            t.whatItDoes,
            ...t.functionalNeeds,
            ...t.whoFindsUseful,
            ...t.typesAndVariations,
          ]
            .join(" ")
            .toLowerCase();
          return haystack.includes(q);
        });
      }

      ok(res, items);
    },

    async getTechnology(req: Request, res: Response): Promise<void> {
      const slug = strParam(req.params.slug);
      const tech = await repos.knowledge.findTechnologyBySlug(slug, false);
      if (!tech) throw ApiError.notFound("not_found", "Assistive technology not found");

      const [allRefs, allTechs] = await Promise.all([
        repos.knowledge.listReferences(),
        repos.knowledge.listTechnologies({ includeAllStatuses: false }),
      ]);
      const refMap = new Map(allRefs.map((r) => [r.id, r]));
      const references = tech.referenceIds
        .map((id) => refMap.get(id))
        .filter((r): r is NonNullable<typeof r> => Boolean(r));
      const related = allTechs.filter((t) => tech.relatedSlugs.includes(t.slug));

      ok(res, { technology: tech, references, related });
    },

    async listArticles(req: Request, res: Response): Promise<void> {
      const sectionRaw = strParam(req.query.section);
      const q = strParam(req.query.q).toLowerCase();
      const section =
        sectionRaw === "assistive-technology" || sectionRaw === "disability-awareness"
          ? (sectionRaw as EducationalArticle["section"])
          : undefined;

      let items = await repos.knowledge.listArticles({
        section,
        includeAllStatuses: false,
      });

      if (q) {
        items = items.filter((a) =>
          [a.title, a.topicCategory, a.summary, ...a.keyTakeaways]
            .join(" ")
            .toLowerCase()
            .includes(q)
        );
      }

      ok(res, items);
    },

    async getArticle(req: Request, res: Response): Promise<void> {
      const slug = strParam(req.params.slug);
      const article = await repos.knowledge.findArticleBySlug(slug, false);
      if (!article) throw ApiError.notFound("not_found", "Educational article not found");

      const allRefs = await repos.knowledge.listReferences();
      const refMap = new Map(allRefs.map((r) => [r.id, r]));
      const references = article.referenceIds
        .map((id) => refMap.get(id))
        .filter((r): r is NonNullable<typeof r> => Boolean(r));

      ok(res, { article, references });
    },

    async listResources(req: Request, res: Response): Promise<void> {
      const scope = strParam(req.query.scope).toLowerCase();
      const kind = strParam(req.query.kind);
      const q = strParam(req.query.q).toLowerCase();

      let items = await repos.knowledge.listResources({ includeAllStatuses: false });

      if (scope && scope !== "all") {
        items = items.filter((r) => r.geographicScope.toLowerCase().includes(scope));
      }
      if (kind && kind !== "all") {
        items = items.filter((r) => r.resourceKind === kind);
      }
      if (q) {
        items = items.filter((r) =>
          [r.name, r.shortName, r.organisation, r.whatItIs, r.purpose]
            .join(" ")
            .toLowerCase()
            .includes(q)
        );
      }

      ok(res, items);
    },

    async listCampaigns(_req: Request, res: Response): Promise<void> {
      ok(res, await repos.knowledge.listCampaigns({ includeAllStatuses: false }));
    },

    async submitFeedback(req: Request, res: Response): Promise<void> {
      const created = await repos.knowledge.createContentFeedback({
        id: newId("cfb"),
        entityType: req.body.entityType,
        entitySlug: req.body.entitySlug ?? "",
        feedbackCategory: req.body.feedbackCategory,
        message: req.body.message,
        moderationStatus: "pending",
        moderatorNote: "",
        createdAt: new Date().toISOString(),
      });
      ok(res, created, 201);
    },
  };
}
