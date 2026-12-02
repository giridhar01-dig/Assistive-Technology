/**
 * Repository interfaces — the persistence contract.
 *
 * PHASE 3 NOTE: the in-memory adapters in ./in-memory.ts are TEMPORARY
 * stand-ins until PostgreSQL/Supabase repositories are implemented.
 * Nothing outside this layer knows where data is stored.
 */

import type {
  ActivityEntry,
  AccessibilityPreferences,
  AiJob,
  AssistiveTechnology,
  AwarenessCampaign,
  BoardItem,
  CommunicationBoard,
  ContactMessage,
  ContentFeedback,
  ContentReviewRecord,
  EducationalArticle,
  Feedback,
  GovernmentResource,
  KnowledgeCategory,
  Profile,
  PublicationStatus,
  Reminder,
  ResearchReference,
  SavedPhrase,
  UploadedFile,
  UserRecord,
} from "../types";

export interface UserRepository {
  create(record: UserRecord): Promise<UserRecord>;
  findByEmail(email: string): Promise<UserRecord | null>;
  findById(id: string): Promise<UserRecord | null>;
  updateProfile(id: string, patch: Partial<Profile>): Promise<UserRecord>;
  updatePreferences(
    id: string,
    patch: Partial<AccessibilityPreferences>
  ): Promise<UserRecord>;
  /** Persist a scrypt hash (local dev auth provider only). */
  updatePasswordHash(id: string, hash: string): Promise<void>;
  count(): Promise<number>;
}

export interface FileRepository {
  create(file: UploadedFile): Promise<UploadedFile>;
  findById(id: string): Promise<UploadedFile | null>;
  listByUser(userId: string): Promise<UploadedFile[]>;
  updateStatus(id: string, status: UploadedFile["processingStatus"]): Promise<UploadedFile>;
}

export interface JobRepository {
  create(job: AiJob): Promise<AiJob>;
  findById(id: string): Promise<AiJob | null>;
  listByUser(userId: string, opts?: { module?: string; limit?: number }): Promise<AiJob[]>;
  update(id: string, patch: Partial<AiJob>): Promise<AiJob>;
}

export interface BoardRepository {
  create(board: CommunicationBoard): Promise<CommunicationBoard>;
  findById(id: string): Promise<CommunicationBoard | null>;
  listByUser(userId: string): Promise<CommunicationBoard[]>;
  update(id: string, patch: Partial<CommunicationBoard>): Promise<CommunicationBoard>;
  delete(id: string): Promise<void>;
}

export interface BoardItemRepository {
  create(item: BoardItem): Promise<BoardItem>;
  findById(id: string): Promise<BoardItem | null>;
  listByBoard(boardId: string): Promise<BoardItem[]>;
  update(id: string, patch: Partial<BoardItem>): Promise<BoardItem>;
  delete(id: string): Promise<void>;
  maxPosition(boardId: string): Promise<number>;
}

export interface PhraseRepository {
  create(phrase: SavedPhrase): Promise<SavedPhrase>;
  findById(id: string): Promise<SavedPhrase | null>;
  listByUser(userId: string): Promise<SavedPhrase[]>;
  delete(id: string): Promise<void>;
}

export interface ReminderRepository {
  create(reminder: Reminder): Promise<Reminder>;
  findById(id: string): Promise<Reminder | null>;
  listByUser(userId: string): Promise<Reminder[]>;
  update(id: string, patch: Partial<Reminder>): Promise<Reminder>;
  delete(id: string): Promise<void>;
}

export interface FeedbackRepository {
  create(feedback: Feedback): Promise<Feedback>;
  listByUser(userId: string): Promise<Feedback[]>;
}

export interface ActivityRepository {
  create(entry: ActivityEntry): Promise<ActivityEntry>;
  listByUser(
    userId: string,
    opts?: { module?: string; limit?: number }
  ): Promise<ActivityEntry[]>;
  delete(id: string): Promise<void>;
  deleteByUser(userId: string): Promise<void>;
}

export interface ContactRepository {
  create(message: ContactMessage): Promise<ContactMessage>;
}

export interface KnowledgeRepository {
  listCategories(): Promise<KnowledgeCategory[]>;
  listReferences(): Promise<ResearchReference[]>;
  getReferenceById(id: string): Promise<ResearchReference | null>;
  upsertReference(ref: ResearchReference): Promise<ResearchReference>;

  listTechnologies(opts?: { includeAllStatuses?: boolean }): Promise<AssistiveTechnology[]>;
  findTechnologyBySlug(slug: string, includeAllStatuses?: boolean): Promise<AssistiveTechnology | null>;
  findTechnologyById(id: string): Promise<AssistiveTechnology | null>;
  saveTechnology(tech: AssistiveTechnology): Promise<AssistiveTechnology>;
  deleteTechnology(id: string): Promise<void>;

  listArticles(opts?: {
    section?: EducationalArticle["section"];
    includeAllStatuses?: boolean;
  }): Promise<EducationalArticle[]>;
  findArticleBySlug(slug: string, includeAllStatuses?: boolean): Promise<EducationalArticle | null>;
  findArticleById(id: string): Promise<EducationalArticle | null>;
  saveArticle(article: EducationalArticle): Promise<EducationalArticle>;
  deleteArticle(id: string): Promise<void>;

  listResources(opts?: { includeAllStatuses?: boolean }): Promise<GovernmentResource[]>;
  findResourceBySlug(slug: string, includeAllStatuses?: boolean): Promise<GovernmentResource | null>;
  findResourceById(id: string): Promise<GovernmentResource | null>;
  saveResource(resource: GovernmentResource): Promise<GovernmentResource>;
  deleteResource(id: string): Promise<void>;

  listCampaigns(opts?: { includeAllStatuses?: boolean }): Promise<AwarenessCampaign[]>;
  findCampaignById(id: string): Promise<AwarenessCampaign | null>;
  saveCampaign(campaign: AwarenessCampaign): Promise<AwarenessCampaign>;
  deleteCampaign(id: string): Promise<void>;

  listReviews(opts?: {
    entityType?: ContentReviewRecord["entityType"];
    entityId?: string;
  }): Promise<ContentReviewRecord[]>;
  createReview(record: ContentReviewRecord): Promise<ContentReviewRecord>;

  listContentFeedback(): Promise<ContentFeedback[]>;
  findContentFeedbackById(id: string): Promise<ContentFeedback | null>;
  createContentFeedback(entry: ContentFeedback): Promise<ContentFeedback>;
  updateContentFeedback(
    id: string,
    patch: { moderationStatus: ContentFeedback["moderationStatus"]; moderatorNote?: string }
  ): Promise<ContentFeedback>;
}

/** Convenience status transition type for CMS editorial checks. */
export type CmsEntityStatus = PublicationStatus;

/** Session denylist for revoked (logged-out) tokens. Temporary in-memory. */
export interface TokenDenylist {
  add(jti: string, expiresAtMs: number): Promise<void>;
  has(jti: string): Promise<boolean>;
}

export interface Repositories {
  users: UserRepository;
  files: FileRepository;
  jobs: JobRepository;
  boards: BoardRepository;
  boardItems: BoardItemRepository;
  phrases: PhraseRepository;
  reminders: ReminderRepository;
  feedback: FeedbackRepository;
  activity: ActivityRepository;
  contact: ContactRepository;
  knowledge: KnowledgeRepository;
  tokens: TokenDenylist;
  /** TEMPORARY local: wipe-and-reseed demo data (dev only). */
  resetDemoData(): Promise<void>;
  /** Seed demo user + assistant data when the store is empty (dev only). */
  seedDemoDataIfEmpty(): Promise<void>;
}
