/**
 * Content Management & Editorial Fact-Verification Service.
 *
 * Enforces the publication workflow:
 *   draft → fact_check → editorial_approval → published → needs_review / archived
 *
 * Critical safeguards:
 *  - New items always start in `draft` (never auto-published).
 *  - Transitioning to `published` requires at least one valid ResearchReference
 *    and a `lastVerifiedDate` so unverified factual claims cannot be published.
 *  - Every workflow transition records an immutable ContentReviewRecord.
 */

import type { Repositories } from "../repositories/interfaces";
import type {
  AssistiveTechnology,
  AwarenessCampaign,
  ContentFeedback,
  ContentReviewRecord,
  EducationalArticle,
  GovernmentResource,
  PublicationStatus,
  ResearchReference,
  UserRecord,
} from "../types";
import { ApiError } from "../utils/errors";
import { newId } from "../utils/ids";

export type CmsEntityType = ContentReviewRecord["entityType"];

const VALID_TRANSITIONS: Record<PublicationStatus, PublicationStatus[]> = {
  draft: ["fact_check", "archived"],
  fact_check: ["draft", "editorial_approval", "needs_review", "archived"],
  editorial_approval: ["fact_check", "published", "needs_review", "archived"],
  published: ["needs_review", "archived"],
  needs_review: ["fact_check", "editorial_approval", "published", "archived"],
  archived: ["draft", "needs_review"],
};

export class CmsService {
  constructor(private readonly repos: Repositories) {}

  async getOverview() {
    const [techs, articles, resources, campaigns, feedback, reviews] = await Promise.all([
      this.repos.knowledge.listTechnologies({ includeAllStatuses: true }),
      this.repos.knowledge.listArticles({ includeAllStatuses: true }),
      this.repos.knowledge.listResources({ includeAllStatuses: true }),
      this.repos.knowledge.listCampaigns({ includeAllStatuses: true }),
      this.repos.knowledge.listContentFeedback(),
      this.repos.knowledge.listReviews(),
    ]);

    const countByStatus = (items: Array<{ publicationStatus: PublicationStatus }>) => {
      const counts: Record<PublicationStatus, number> = {
        draft: 0,
        fact_check: 0,
        editorial_approval: 0,
        published: 0,
        needs_review: 0,
        archived: 0,
      };
      for (const item of items) counts[item.publicationStatus] += 1;
      return counts;
    };

    return {
      technologies: countByStatus(techs),
      articles: countByStatus(articles),
      resources: countByStatus(resources),
      campaigns: countByStatus(campaigns),
      pendingFeedback: feedback.filter((f) => f.moderationStatus === "pending").length,
      totalReviews: reviews.length,
    };
  }

  private async ensureReferencesExist(referenceIds: string[]): Promise<void> {
    for (const id of referenceIds) {
      const ref = await this.repos.knowledge.getReferenceById(id);
      if (!ref) {
        throw ApiError.badRequest(
          "invalid_reference",
          `Research reference '${id}' does not exist`,
          { referenceIds: `Unknown reference ID: ${id}` }
        );
      }
    }
  }

  async createTechnology(
    admin: UserRecord,
    input: Omit<
      AssistiveTechnology,
      "id" | "publicationStatus" | "reviewedBy" | "createdAt" | "updatedAt"
    >
  ): Promise<AssistiveTechnology> {
    const existingSlug = await this.repos.knowledge.findTechnologyBySlug(input.slug, true);
    if (existingSlug) {
      throw ApiError.conflict("duplicate_slug", "A technology with this slug already exists", {
        slug: "Choose a unique slug",
      });
    }
    await this.ensureReferencesExist(input.referenceIds);
    const now = new Date().toISOString();
    const record: AssistiveTechnology = {
      id: newId("at"),
      ...input,
      publicationStatus: "draft",
      reviewedBy: admin.profile.displayName,
      createdAt: now,
      updatedAt: now,
    };
    return this.repos.knowledge.saveTechnology(record);
  }

  async updateTechnology(
    admin: UserRecord,
    id: string,
    patch: Partial<
      Omit<AssistiveTechnology, "id" | "publicationStatus" | "createdAt" | "updatedAt">
    >
  ): Promise<AssistiveTechnology> {
    const existing = await this.repos.knowledge.findTechnologyById(id);
    if (!existing) throw ApiError.notFound("not_found", "Technology not found");
    if (patch.slug && patch.slug !== existing.slug) {
      const clash = await this.repos.knowledge.findTechnologyBySlug(patch.slug, true);
      if (clash && clash.id !== id) {
        throw ApiError.conflict("duplicate_slug", "A technology with this slug already exists", {
          slug: "Choose a unique slug",
        });
      }
    }
    if (patch.referenceIds) {
      await this.ensureReferencesExist(patch.referenceIds);
    }
    const updated: AssistiveTechnology = {
      ...existing,
      ...patch,
      reviewedBy: patch.reviewedBy ?? admin.profile.displayName,
      updatedAt: new Date().toISOString(),
    };
    return this.repos.knowledge.saveTechnology(updated);
  }

  async deleteTechnology(id: string): Promise<void> {
    const existing = await this.repos.knowledge.findTechnologyById(id);
    if (!existing) throw ApiError.notFound("not_found", "Technology not found");
    await this.repos.knowledge.deleteTechnology(id);
  }

  async createArticle(
    admin: UserRecord,
    input: Omit<
      EducationalArticle,
      "id" | "publicationStatus" | "reviewedBy" | "createdAt" | "updatedAt"
    >
  ): Promise<EducationalArticle> {
    const existingSlug = await this.repos.knowledge.findArticleBySlug(input.slug, true);
    if (existingSlug) {
      throw ApiError.conflict("duplicate_slug", "An article with this slug already exists", {
        slug: "Choose a unique slug",
      });
    }
    await this.ensureReferencesExist(input.referenceIds);
    const now = new Date().toISOString();
    const record: EducationalArticle = {
      id: newId("art"),
      ...input,
      publicationStatus: "draft",
      reviewedBy: admin.profile.displayName,
      createdAt: now,
      updatedAt: now,
    };
    return this.repos.knowledge.saveArticle(record);
  }

  async updateArticle(
    admin: UserRecord,
    id: string,
    patch: Partial<
      Omit<EducationalArticle, "id" | "publicationStatus" | "createdAt" | "updatedAt">
    >
  ): Promise<EducationalArticle> {
    const existing = await this.repos.knowledge.findArticleById(id);
    if (!existing) throw ApiError.notFound("not_found", "Article not found");
    if (patch.slug && patch.slug !== existing.slug) {
      const clash = await this.repos.knowledge.findArticleBySlug(patch.slug, true);
      if (clash && clash.id !== id) {
        throw ApiError.conflict("duplicate_slug", "An article with this slug already exists", {
          slug: "Choose a unique slug",
        });
      }
    }
    if (patch.referenceIds) {
      await this.ensureReferencesExist(patch.referenceIds);
    }
    const updated: EducationalArticle = {
      ...existing,
      ...patch,
      reviewedBy: patch.reviewedBy ?? admin.profile.displayName,
      updatedAt: new Date().toISOString(),
    };
    return this.repos.knowledge.saveArticle(updated);
  }

  async deleteArticle(id: string): Promise<void> {
    const existing = await this.repos.knowledge.findArticleById(id);
    if (!existing) throw ApiError.notFound("not_found", "Article not found");
    await this.repos.knowledge.deleteArticle(id);
  }

  async createResource(
    admin: UserRecord,
    input: Omit<
      GovernmentResource,
      "id" | "publicationStatus" | "reviewedBy" | "createdAt" | "updatedAt"
    >
  ): Promise<GovernmentResource> {
    const existingSlug = await this.repos.knowledge.findResourceBySlug(input.slug, true);
    if (existingSlug) {
      throw ApiError.conflict("duplicate_slug", "A resource with this slug already exists", {
        slug: "Choose a unique slug",
      });
    }
    await this.ensureReferencesExist(input.referenceIds);
    const now = new Date().toISOString();
    const record: GovernmentResource = {
      id: newId("res"),
      ...input,
      publicationStatus: "draft",
      reviewedBy: admin.profile.displayName,
      createdAt: now,
      updatedAt: now,
    };
    return this.repos.knowledge.saveResource(record);
  }

  async updateResource(
    admin: UserRecord,
    id: string,
    patch: Partial<
      Omit<GovernmentResource, "id" | "publicationStatus" | "createdAt" | "updatedAt">
    >
  ): Promise<GovernmentResource> {
    const existing = await this.repos.knowledge.findResourceById(id);
    if (!existing) throw ApiError.notFound("not_found", "Resource not found");
    if (patch.referenceIds) {
      await this.ensureReferencesExist(patch.referenceIds);
    }
    const updated: GovernmentResource = {
      ...existing,
      ...patch,
      reviewedBy: patch.reviewedBy ?? admin.profile.displayName,
      updatedAt: new Date().toISOString(),
    };
    return this.repos.knowledge.saveResource(updated);
  }

  async deleteResource(id: string): Promise<void> {
    const existing = await this.repos.knowledge.findResourceById(id);
    if (!existing) throw ApiError.notFound("not_found", "Resource not found");
    await this.repos.knowledge.deleteResource(id);
  }

  async createCampaign(
    admin: UserRecord,
    input: Omit<
      AwarenessCampaign,
      "id" | "publicationStatus" | "reviewedBy" | "createdAt" | "updatedAt"
    >
  ): Promise<AwarenessCampaign> {
    await this.ensureReferencesExist(input.referenceIds);
    const now = new Date().toISOString();
    const record: AwarenessCampaign = {
      id: newId("cmp"),
      ...input,
      publicationStatus: "draft",
      reviewedBy: admin.profile.displayName,
      createdAt: now,
      updatedAt: now,
    };
    return this.repos.knowledge.saveCampaign(record);
  }

  async updateCampaign(
    admin: UserRecord,
    id: string,
    patch: Partial<
      Omit<AwarenessCampaign, "id" | "publicationStatus" | "createdAt" | "updatedAt">
    >
  ): Promise<AwarenessCampaign> {
    const existing = await this.repos.knowledge.findCampaignById(id);
    if (!existing) throw ApiError.notFound("not_found", "Campaign not found");
    if (patch.referenceIds) {
      await this.ensureReferencesExist(patch.referenceIds);
    }
    const updated: AwarenessCampaign = {
      ...existing,
      ...patch,
      reviewedBy: patch.reviewedBy ?? admin.profile.displayName,
      updatedAt: new Date().toISOString(),
    };
    return this.repos.knowledge.saveCampaign(updated);
  }

  async deleteCampaign(id: string): Promise<void> {
    const existing = await this.repos.knowledge.findCampaignById(id);
    if (!existing) throw ApiError.notFound("not_found", "Campaign not found");
    await this.repos.knowledge.deleteCampaign(id);
  }

  async upsertReference(input: Omit<ResearchReference, "id"> & { id?: string }): Promise<ResearchReference> {
    const record: ResearchReference = {
      id: input.id ?? newId("ref"),
      title: input.title,
      publishingOrganisation: input.publishingOrganisation,
      url: input.url,
      publicationDate: input.publicationDate,
      lastAccessedDate: input.lastAccessedDate,
      lastVerifiedDate: input.lastVerifiedDate,
      notes: input.notes,
    };
    return this.repos.knowledge.upsertReference(record);
  }

  async transitionWorkflow(
    admin: UserRecord,
    input: {
      entityType: CmsEntityType;
      entityId: string;
      toStatus: PublicationStatus;
      outcome: string;
      changesMade: string;
      nextReviewDate?: string;
    }
  ): Promise<{
    entityType: CmsEntityType;
    entityId: string;
    status: PublicationStatus;
    review: ContentReviewRecord;
  }> {
    const { entityType, entityId, toStatus } = input;

    const loadEntity = async () => {
      if (entityType === "technology") {
        const item = await this.repos.knowledge.findTechnologyById(entityId);
        if (!item) throw ApiError.notFound("not_found", "Technology not found");
        return { kind: "technology" as const, item };
      }
      if (entityType === "article") {
        const item = await this.repos.knowledge.findArticleById(entityId);
        if (!item) throw ApiError.notFound("not_found", "Article not found");
        return { kind: "article" as const, item };
      }
      if (entityType === "resource") {
        const item = await this.repos.knowledge.findResourceById(entityId);
        if (!item) throw ApiError.notFound("not_found", "Resource not found");
        return { kind: "resource" as const, item };
      }
      const item = await this.repos.knowledge.findCampaignById(entityId);
      if (!item) throw ApiError.notFound("not_found", "Campaign not found");
      return { kind: "campaign" as const, item };
    };

    const loaded = await loadEntity();
    const currentStatus = loaded.item.publicationStatus;
    const referenceIds = loaded.item.referenceIds;
    const lastVerifiedDate = loaded.item.lastVerifiedDate;
    const nextReviewDate = input.nextReviewDate ?? loaded.item.nextReviewDate;

    if (currentStatus !== toStatus && !VALID_TRANSITIONS[currentStatus].includes(toStatus)) {
      throw ApiError.badRequest(
        "invalid_transition",
        `Cannot transition from '${currentStatus}' to '${toStatus}'`,
        { toStatus: `Allowed next states: ${VALID_TRANSITIONS[currentStatus].join(", ")}` }
      );
    }

    if (toStatus === "published") {
      if (!referenceIds || referenceIds.length === 0) {
        throw ApiError.badRequest(
          "missing_sources",
          "Publishing requires at least one verified Research Reference",
          { referenceIds: "Attach at least one authoritative source before publishing" }
        );
      }
      if (!lastVerifiedDate.trim()) {
        throw ApiError.badRequest(
          "missing_verification_date",
          "Publishing requires a lastVerifiedDate"
        );
      }
    }

    const now = new Date().toISOString();
    const todayDate = now.slice(0, 10);

    if (loaded.kind === "technology") {
      await this.repos.knowledge.saveTechnology({
        ...loaded.item,
        publicationStatus: toStatus,
        lastVerifiedDate: toStatus === "published" ? todayDate : loaded.item.lastVerifiedDate,
        nextReviewDate,
        reviewedBy: admin.profile.displayName,
        updatedAt: now,
      });
    } else if (loaded.kind === "article") {
      await this.repos.knowledge.saveArticle({
        ...loaded.item,
        publicationStatus: toStatus,
        lastVerifiedDate: toStatus === "published" ? todayDate : loaded.item.lastVerifiedDate,
        nextReviewDate,
        reviewedBy: admin.profile.displayName,
        updatedAt: now,
      });
    } else if (loaded.kind === "resource") {
      await this.repos.knowledge.saveResource({
        ...loaded.item,
        publicationStatus: toStatus,
        lastVerifiedDate: toStatus === "published" ? todayDate : loaded.item.lastVerifiedDate,
        nextReviewDate,
        reviewedBy: admin.profile.displayName,
        updatedAt: now,
      });
    } else {
      await this.repos.knowledge.saveCampaign({
        ...loaded.item,
        publicationStatus: toStatus,
        lastVerifiedDate: toStatus === "published" ? todayDate : loaded.item.lastVerifiedDate,
        nextReviewDate,
        reviewedBy: admin.profile.displayName,
        updatedAt: now,
      });
    }

    const review = await this.repos.knowledge.createReview({
      id: newId("rev"),
      entityType,
      entityId,
      reviewerId: admin.id,
      reviewerName: admin.profile.displayName,
      fromStatus: currentStatus,
      toStatus,
      outcome: input.outcome,
      changesMade: input.changesMade,
      nextReviewDate,
      createdAt: now,
    });

    return { entityType, entityId, status: toStatus, review };
  }

  async moderateFeedback(
    id: string,
    patch: { moderationStatus: ContentFeedback["moderationStatus"]; moderatorNote?: string }
  ): Promise<ContentFeedback> {
    const existing = await this.repos.knowledge.findContentFeedbackById(id);
    if (!existing) throw ApiError.notFound("not_found", "Feedback entry not found");
    return this.repos.knowledge.updateContentFeedback(id, patch);
  }
}
