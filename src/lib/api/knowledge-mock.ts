/**
 * Mock Knowledge Hub, Disability Awareness & Admin CMS persistence
 * (localStorage fallback when NEXT_PUBLIC_API_URL is unset).
 */

import type {
  AssistiveTechnology,
  AwarenessCampaign,
  ContentFeedback,
  ContentReviewRecord,
  EducationalArticle,
  GovernmentResource,
  KnowledgeCategory,
  PublicationStatus,
  ResearchReference,
  UploadedFile,
} from "@/lib/types";
import {
  SEED_ARTICLES,
  SEED_CAMPAIGNS,
  SEED_CATEGORIES,
  SEED_REFERENCES,
  SEED_RESOURCES,
  SEED_TECHNOLOGIES,
} from "@/lib/knowledge/seed-data";
import { FILE_RULES } from "@/lib/utils/constants";
import { ApiFailure } from "./errors";
import { loadState, newId } from "./mock-db";

const KNOWLEDGE_STORAGE_KEY = "accessbridge:knowledge:v1";

interface KnowledgeMockState {
  version: 1;
  categories: KnowledgeCategory[];
  references: ResearchReference[];
  technologies: AssistiveTechnology[];
  articles: EducationalArticle[];
  resources: GovernmentResource[];
  campaigns: AwarenessCampaign[];
  reviews: ContentReviewRecord[];
  feedback: ContentFeedback[];
}

function seedKnowledgeState(): KnowledgeMockState {
  return {
    version: 1,
    categories: structuredClone(SEED_CATEGORIES),
    references: structuredClone(SEED_REFERENCES),
    technologies: structuredClone(SEED_TECHNOLOGIES),
    articles: structuredClone(SEED_ARTICLES),
    resources: structuredClone(SEED_RESOURCES),
    campaigns: structuredClone(SEED_CAMPAIGNS),
    reviews: [],
    feedback: [],
  };
}

function readKnowledge(): KnowledgeMockState {
  if (typeof window === "undefined") return seedKnowledgeState();
  try {
    const raw = window.localStorage.getItem(KNOWLEDGE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as KnowledgeMockState;
      if (parsed?.version === 1 && Array.isArray(parsed.technologies)) {
        return parsed;
      }
    }
  } catch {
    /* corrupt storage — fall back to seed */
  }
  const seeded = seedKnowledgeState();
  try {
    window.localStorage.setItem(KNOWLEDGE_STORAGE_KEY, JSON.stringify(seeded));
  } catch {
    /* ignore storage quota */
  }
  return seeded;
}

function writeKnowledge(state: KnowledgeMockState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KNOWLEDGE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* ignore */
  }
}

export function resetKnowledgeMock(): void {
  const seeded = seedKnowledgeState();
  writeKnowledge(seeded);
}

function requireAdmin() {
  const appState = loadState();
  if (!appState.session || new Date(appState.session.expiresAt).getTime() < Date.now()) {
    throw new ApiFailure("unauthorized", "Please log in to continue.");
  }
  const user = appState.users.find((u) => u.id === appState.session!.userId);
  if (!user) throw new ApiFailure("unauthorized", "Please log in to continue.");
  if (user.profile.role !== "admin") {
    throw new ApiFailure("forbidden", "Administrator access required.");
  }
  return user;
}

const VALID_TRANSITIONS: Record<PublicationStatus, PublicationStatus[]> = {
  draft: ["fact_check", "archived"],
  fact_check: ["draft", "editorial_approval", "needs_review", "archived"],
  editorial_approval: ["fact_check", "published", "needs_review", "archived"],
  published: ["needs_review", "archived"],
  needs_review: ["fact_check", "editorial_approval", "published", "archived"],
  archived: ["draft", "needs_review"],
};

export interface TechnologyFilterQuery {
  q?: string;
  category?: string;
  techType?: string;
  costTier?: string;
  featured?: boolean;
}

export const mockKnowledge = {
  async listCategories(): Promise<KnowledgeCategory[]> {
    return [...readKnowledge().categories].sort((a, b) => a.sortOrder - b.sortOrder);
  },

  async listReferences(): Promise<ResearchReference[]> {
    return [...readKnowledge().references];
  },

  async listTechnologies(filter: TechnologyFilterQuery = {}): Promise<AssistiveTechnology[]> {
    let items = readKnowledge().technologies.filter(
      (t) => t.publicationStatus === "published"
    );
    if (filter.category && filter.category !== "all") {
      items = items.filter(
        (t) =>
          t.primaryCategory === filter.category ||
          t.categories.includes(filter.category as AssistiveTechnology["primaryCategory"])
      );
    }
    if (filter.techType && filter.techType !== "all") {
      items = items.filter((t) => t.techType === filter.techType);
    }
    if (filter.costTier && filter.costTier !== "all") {
      items = items.filter((t) => t.costTier === filter.costTier);
    }
    if (filter.featured) {
      items = items.filter((t) => t.featured);
    }
    if (filter.q?.trim()) {
      const q = filter.q.trim().toLowerCase();
      items = items.filter((t) =>
        [
          t.name,
          t.shortDefinition,
          t.whatItDoes,
          ...t.functionalNeeds,
          ...t.whoFindsUseful,
          ...t.typesAndVariations,
        ]
          .join(" ")
          .toLowerCase()
          .includes(q)
      );
    }
    return items.sort((a, b) => a.name.localeCompare(b.name));
  },

  async getTechnology(slug: string): Promise<{
    technology: AssistiveTechnology;
    references: ResearchReference[];
    related: AssistiveTechnology[];
  }> {
    const store = readKnowledge();
    const tech = store.technologies.find(
      (t) => t.slug === slug && t.publicationStatus === "published"
    );
    if (!tech) throw new ApiFailure("not_found", "Assistive technology not found.");
    const refMap = new Map(store.references.map((r) => [r.id, r]));
    const references = tech.referenceIds
      .map((id) => refMap.get(id))
      .filter((r): r is ResearchReference => Boolean(r));
    const related = store.technologies.filter(
      (t) => t.publicationStatus === "published" && tech.relatedSlugs.includes(t.slug)
    );
    return { technology: tech, references, related };
  },

  async listArticles(filter: {
    section?: EducationalArticle["section"];
    q?: string;
  } = {}): Promise<EducationalArticle[]> {
    let items = readKnowledge().articles.filter((a) => a.publicationStatus === "published");
    if (filter.section) {
      items = items.filter((a) => a.section === filter.section);
    }
    if (filter.q?.trim()) {
      const q = filter.q.trim().toLowerCase();
      items = items.filter((a) =>
        [a.title, a.topicCategory, a.summary, ...a.keyTakeaways]
          .join(" ")
          .toLowerCase()
          .includes(q)
      );
    }
    return items;
  },

  async getArticle(slug: string): Promise<{
    article: EducationalArticle;
    references: ResearchReference[];
  }> {
    const store = readKnowledge();
    const article = store.articles.find(
      (a) => a.slug === slug && a.publicationStatus === "published"
    );
    if (!article) throw new ApiFailure("not_found", "Educational article not found.");
    const refMap = new Map(store.references.map((r) => [r.id, r]));
    const references = article.referenceIds
      .map((id) => refMap.get(id))
      .filter((r): r is ResearchReference => Boolean(r));
    return { article, references };
  },

  async listResources(filter: {
    scope?: string;
    kind?: string;
    q?: string;
  } = {}): Promise<GovernmentResource[]> {
    let items = readKnowledge().resources.filter((r) => r.publicationStatus === "published");
    if (filter.scope && filter.scope !== "all") {
      const scope = filter.scope.toLowerCase();
      items = items.filter((r) => r.geographicScope.toLowerCase().includes(scope));
    }
    if (filter.kind && filter.kind !== "all") {
      items = items.filter((r) => r.resourceKind === filter.kind);
    }
    if (filter.q?.trim()) {
      const q = filter.q.trim().toLowerCase();
      items = items.filter((r) =>
        [r.name, r.shortName, r.organisation, r.whatItIs, r.purpose]
          .join(" ")
          .toLowerCase()
          .includes(q)
      );
    }
    return items;
  },

  async listCampaigns(): Promise<AwarenessCampaign[]> {
    return readKnowledge().campaigns.filter((c) => c.publicationStatus === "published");
  },

  async submitFeedback(input: {
    entityType: ContentFeedback["entityType"];
    entitySlug?: string;
    feedbackCategory: ContentFeedback["feedbackCategory"];
    message: string;
  }): Promise<ContentFeedback> {
    if (!input.message.trim() || input.message.trim().length < 5) {
      throw new ApiFailure("validation", "Please enter at least 5 characters of feedback.", {
        message: "Please enter at least 5 characters.",
      });
    }
    const store = readKnowledge();
    const created: ContentFeedback = {
      id: newId("cfb"),
      entityType: input.entityType,
      entitySlug: input.entitySlug ?? "",
      feedbackCategory: input.feedbackCategory,
      message: input.message.trim(),
      moderationStatus: "pending",
      moderatorNote: "",
      createdAt: new Date().toISOString(),
    };
    store.feedback.unshift(created);
    writeKnowledge(store);
    return created;
  },
};

export type CmsOverview = {
  technologies: Record<PublicationStatus, number>;
  articles: Record<PublicationStatus, number>;
  resources: Record<PublicationStatus, number>;
  campaigns: Record<PublicationStatus, number>;
  pendingFeedback: number;
  totalReviews: number;
};

export const mockCms = {
  async overview(): Promise<CmsOverview> {
    requireAdmin();
    const store = readKnowledge();
    const countBy = (items: Array<{ publicationStatus: PublicationStatus }>) => {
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
      technologies: countBy(store.technologies),
      articles: countBy(store.articles),
      resources: countBy(store.resources),
      campaigns: countBy(store.campaigns),
      pendingFeedback: store.feedback.filter((f) => f.moderationStatus === "pending").length,
      totalReviews: store.reviews.length,
    };
  },

  async listTechnologies(): Promise<AssistiveTechnology[]> {
    requireAdmin();
    return [...readKnowledge().technologies].sort((a, b) => a.name.localeCompare(b.name));
  },

  async createTechnology(
    input: Omit<
      AssistiveTechnology,
      "id" | "publicationStatus" | "reviewedBy" | "createdAt" | "updatedAt"
    >
  ): Promise<AssistiveTechnology> {
    const admin = requireAdmin();
    const store = readKnowledge();
    if (store.technologies.some((t) => t.slug === input.slug)) {
      throw new ApiFailure("duplicate_slug", "A technology with this slug already exists.", {
        slug: "Choose a unique slug",
      });
    }
    const now = new Date().toISOString();
    const record: AssistiveTechnology = {
      id: newId("at"),
      ...input,
      publicationStatus: "draft",
      reviewedBy: admin.profile.displayName,
      createdAt: now,
      updatedAt: now,
    };
    store.technologies.unshift(record);
    writeKnowledge(store);
    return record;
  },

  async updateTechnology(
    id: string,
    patch: Partial<Omit<AssistiveTechnology, "id" | "publicationStatus" | "createdAt" | "updatedAt">>
  ): Promise<AssistiveTechnology> {
    const admin = requireAdmin();
    const store = readKnowledge();
    const idx = store.technologies.findIndex((t) => t.id === id);
    if (idx < 0) throw new ApiFailure("not_found", "Technology not found.");
    const updated: AssistiveTechnology = {
      ...store.technologies[idx]!,
      ...patch,
      reviewedBy: patch.reviewedBy ?? admin.profile.displayName,
      updatedAt: new Date().toISOString(),
    };
    store.technologies[idx] = updated;
    writeKnowledge(store);
    return updated;
  },

  async deleteTechnology(id: string): Promise<void> {
    requireAdmin();
    const store = readKnowledge();
    const next = store.technologies.filter((t) => t.id !== id);
    if (next.length === store.technologies.length) {
      throw new ApiFailure("not_found", "Technology not found.");
    }
    store.technologies = next;
    writeKnowledge(store);
  },

  async listArticles(): Promise<EducationalArticle[]> {
    requireAdmin();
    return [...readKnowledge().articles];
  },

  async createArticle(
    input: Omit<
      EducationalArticle,
      "id" | "publicationStatus" | "reviewedBy" | "createdAt" | "updatedAt"
    >
  ): Promise<EducationalArticle> {
    const admin = requireAdmin();
    const store = readKnowledge();
    if (store.articles.some((a) => a.slug === input.slug)) {
      throw new ApiFailure("duplicate_slug", "An article with this slug already exists.", {
        slug: "Choose a unique slug",
      });
    }
    const now = new Date().toISOString();
    const record: EducationalArticle = {
      id: newId("art"),
      ...input,
      publicationStatus: "draft",
      reviewedBy: admin.profile.displayName,
      createdAt: now,
      updatedAt: now,
    };
    store.articles.unshift(record);
    writeKnowledge(store);
    return record;
  },

  async updateArticle(
    id: string,
    patch: Partial<Omit<EducationalArticle, "id" | "publicationStatus" | "createdAt" | "updatedAt">>
  ): Promise<EducationalArticle> {
    const admin = requireAdmin();
    const store = readKnowledge();
    const idx = store.articles.findIndex((a) => a.id === id);
    if (idx < 0) throw new ApiFailure("not_found", "Article not found.");
    const updated: EducationalArticle = {
      ...store.articles[idx]!,
      ...patch,
      reviewedBy: patch.reviewedBy ?? admin.profile.displayName,
      updatedAt: new Date().toISOString(),
    };
    store.articles[idx] = updated;
    writeKnowledge(store);
    return updated;
  },

  async deleteArticle(id: string): Promise<void> {
    requireAdmin();
    const store = readKnowledge();
    const next = store.articles.filter((a) => a.id !== id);
    if (next.length === store.articles.length) {
      throw new ApiFailure("not_found", "Article not found.");
    }
    store.articles = next;
    writeKnowledge(store);
  },

  async listResources(): Promise<GovernmentResource[]> {
    requireAdmin();
    return [...readKnowledge().resources];
  },

  async createResource(
    input: Omit<
      GovernmentResource,
      "id" | "publicationStatus" | "reviewedBy" | "createdAt" | "updatedAt"
    >
  ): Promise<GovernmentResource> {
    const admin = requireAdmin();
    const store = readKnowledge();
    if (store.resources.some((r) => r.slug === input.slug)) {
      throw new ApiFailure("duplicate_slug", "A resource with this slug already exists.", {
        slug: "Choose a unique slug",
      });
    }
    const now = new Date().toISOString();
    const record: GovernmentResource = {
      id: newId("res"),
      ...input,
      publicationStatus: "draft",
      reviewedBy: admin.profile.displayName,
      createdAt: now,
      updatedAt: now,
    };
    store.resources.unshift(record);
    writeKnowledge(store);
    return record;
  },

  async updateResource(
    id: string,
    patch: Partial<Omit<GovernmentResource, "id" | "publicationStatus" | "createdAt" | "updatedAt">>
  ): Promise<GovernmentResource> {
    const admin = requireAdmin();
    const store = readKnowledge();
    const idx = store.resources.findIndex((r) => r.id === id);
    if (idx < 0) throw new ApiFailure("not_found", "Resource not found.");
    const updated: GovernmentResource = {
      ...store.resources[idx]!,
      ...patch,
      reviewedBy: patch.reviewedBy ?? admin.profile.displayName,
      updatedAt: new Date().toISOString(),
    };
    store.resources[idx] = updated;
    writeKnowledge(store);
    return updated;
  },

  async deleteResource(id: string): Promise<void> {
    requireAdmin();
    const store = readKnowledge();
    const next = store.resources.filter((r) => r.id !== id);
    if (next.length === store.resources.length) {
      throw new ApiFailure("not_found", "Resource not found.");
    }
    store.resources = next;
    writeKnowledge(store);
  },

  async listCampaigns(): Promise<AwarenessCampaign[]> {
    requireAdmin();
    return [...readKnowledge().campaigns];
  },

  async createCampaign(
    input: Omit<
      AwarenessCampaign,
      "id" | "publicationStatus" | "reviewedBy" | "createdAt" | "updatedAt"
    >
  ): Promise<AwarenessCampaign> {
    const admin = requireAdmin();
    const store = readKnowledge();
    const now = new Date().toISOString();
    const record: AwarenessCampaign = {
      id: newId("cmp"),
      ...input,
      publicationStatus: "draft",
      reviewedBy: admin.profile.displayName,
      createdAt: now,
      updatedAt: now,
    };
    store.campaigns.unshift(record);
    writeKnowledge(store);
    return record;
  },

  async updateCampaign(
    id: string,
    patch: Partial<Omit<AwarenessCampaign, "id" | "publicationStatus" | "createdAt" | "updatedAt">>
  ): Promise<AwarenessCampaign> {
    const admin = requireAdmin();
    const store = readKnowledge();
    const idx = store.campaigns.findIndex((c) => c.id === id);
    if (idx < 0) throw new ApiFailure("not_found", "Campaign not found.");
    const updated: AwarenessCampaign = {
      ...store.campaigns[idx]!,
      ...patch,
      reviewedBy: patch.reviewedBy ?? admin.profile.displayName,
      updatedAt: new Date().toISOString(),
    };
    store.campaigns[idx] = updated;
    writeKnowledge(store);
    return updated;
  },

  async deleteCampaign(id: string): Promise<void> {
    requireAdmin();
    const store = readKnowledge();
    const next = store.campaigns.filter((c) => c.id !== id);
    if (next.length === store.campaigns.length) {
      throw new ApiFailure("not_found", "Campaign not found.");
    }
    store.campaigns = next;
    writeKnowledge(store);
  },

  async listReferences(): Promise<ResearchReference[]> {
    requireAdmin();
    return [...readKnowledge().references];
  },

  async upsertReference(
    input: Omit<ResearchReference, "id"> & { id?: string }
  ): Promise<ResearchReference> {
    requireAdmin();
    const store = readKnowledge();
    const record: ResearchReference = {
      ...input,
      id: input.id ?? newId("ref"),
    };
    const idx = store.references.findIndex((r) => r.id === record.id);
    if (idx >= 0) store.references[idx] = record;
    else store.references.unshift(record);
    writeKnowledge(store);
    return record;
  },

  async listReviews(filter: {
    entityType?: ContentReviewRecord["entityType"];
    entityId?: string;
  } = {}): Promise<ContentReviewRecord[]> {
    requireAdmin();
    return readKnowledge().reviews.filter(
      (r) =>
        (!filter.entityType || r.entityType === filter.entityType) &&
        (!filter.entityId || r.entityId === filter.entityId)
    );
  },

  async transitionWorkflow(input: {
    entityType: ContentReviewRecord["entityType"];
    entityId: string;
    toStatus: PublicationStatus;
    outcome: string;
    changesMade: string;
    nextReviewDate?: string;
  }): Promise<{
    entityType: ContentReviewRecord["entityType"];
    entityId: string;
    status: PublicationStatus;
    review: ContentReviewRecord;
  }> {
    const admin = requireAdmin();
    const store = readKnowledge();
    const list =
      input.entityType === "technology"
        ? store.technologies
        : input.entityType === "article"
          ? store.articles
          : input.entityType === "resource"
            ? store.resources
            : store.campaigns;

    const item = list.find((entry) => entry.id === input.entityId);
    if (!item) throw new ApiFailure("not_found", "Content item not found.");

    const fromStatus = item.publicationStatus;
    if (fromStatus !== input.toStatus && !VALID_TRANSITIONS[fromStatus].includes(input.toStatus)) {
      throw new ApiFailure(
        "invalid_transition",
        `Cannot transition from '${fromStatus}' to '${input.toStatus}'.`
      );
    }
    if (input.toStatus === "published" && item.referenceIds.length === 0) {
      throw new ApiFailure(
        "missing_sources",
        "Publishing requires at least one verified Research Reference."
      );
    }

    const now = new Date().toISOString();
    const todayDate = now.slice(0, 10);
    item.publicationStatus = input.toStatus;
    if (input.toStatus === "published") item.lastVerifiedDate = todayDate;
    if (input.nextReviewDate) item.nextReviewDate = input.nextReviewDate;
    item.reviewedBy = admin.profile.displayName;
    item.updatedAt = now;

    const review: ContentReviewRecord = {
      id: newId("rev"),
      entityType: input.entityType,
      entityId: input.entityId,
      reviewerId: admin.id,
      reviewerName: admin.profile.displayName,
      fromStatus,
      toStatus: input.toStatus,
      outcome: input.outcome,
      changesMade: input.changesMade,
      nextReviewDate: item.nextReviewDate,
      createdAt: now,
    };
    store.reviews.unshift(review);
    writeKnowledge(store);
    return { entityType: input.entityType, entityId: input.entityId, status: input.toStatus, review };
  },

  async listFeedback(): Promise<ContentFeedback[]> {
    requireAdmin();
    return [...readKnowledge().feedback];
  },

  async moderateFeedback(
    id: string,
    patch: { moderationStatus: ContentFeedback["moderationStatus"]; moderatorNote?: string }
  ): Promise<ContentFeedback> {
    requireAdmin();
    const store = readKnowledge();
    const idx = store.feedback.findIndex((f) => f.id === id);
    if (idx < 0) throw new ApiFailure("not_found", "Feedback entry not found.");
    const updated: ContentFeedback = {
      ...store.feedback[idx]!,
      moderationStatus: patch.moderationStatus,
      moderatorNote: patch.moderatorNote ?? store.feedback[idx]!.moderatorNote,
    };
    store.feedback[idx] = updated;
    writeKnowledge(store);
    return updated;
  },

  async uploadMedia(file: File): Promise<UploadedFile> {
    requireAdmin();
    const lower = file.name.toLowerCase();
    const isVideo = file.type === "video/mp4" || file.type === "video/webm";
    const rules = isVideo ? FILE_RULES.video : FILE_RULES.image;
    if (file.size > rules.maxBytes) {
      throw new ApiFailure("file_too_large", `"${file.name}" exceeds ${rules.maxLabel}.`);
    }
    if (!rules.extensions.some((ext) => lower.endsWith(ext))) {
      throw new ApiFailure(
        "invalid_type",
        "Only PNG, JPEG, WebP images or MP4, WebM videos are allowed."
      );
    }
    return {
      id: newId("file"),
      originalName: file.name,
      mimeType: file.type || (isVideo ? "video/mp4" : "image/png"),
      sizeBytes: file.size,
      processingStatus: "completed",
      createdAt: new Date().toISOString(),
    };
  },
};
