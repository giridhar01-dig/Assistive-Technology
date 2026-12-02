/**
 * PostgreSQL repository adapter (Phase 3).
 *
 * Implements the same Repositories interfaces as the temporary in-memory
 * adapter — selected automatically when DATABASE_URL is configured.
 *
 * Access model (mirrors Supabase):
 *   - the API server connects as the `service_role` equivalent
 *     (BYPASSRLS) and enforces ownership in these queries
 *     (every read/write is scoped by user_id),
 *   - Row Level Security (migrations/002_rls.sql) independently protects
 *     data accessed as role `authenticated` (defense in depth).
 *
 * All queries are parameterized (no string interpolation of values).
 */

import pg, { types, type Pool, type PoolClient, type QueryResultRow } from "pg";
import type {
  AccessibilityPreferences,
  ActivityEntry,
  AiJob,
  ArticleSection,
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
  KnowledgeCategoryId,
  Profile,
  Reminder,
  ResearchReference,
  SavedPhrase,
  UploadedFile,
  UserRecord,
} from "../types";
import type {
  KnowledgeRepository,
  Repositories,
  UserRepository,
} from "./interfaces";
import {
  SEED_ARTICLES,
  SEED_CAMPAIGNS,
  SEED_CATEGORIES,
  SEED_REFERENCES,
  SEED_RESOURCES,
  SEED_TECHNOLOGIES,
} from "../data/knowledge-seed";

const { Pool: PgPool } = pg;

// Type parsers (idempotent): timestamptz → ISO string, int8 → number.
let typesConfigured = false;
function configureTypes(): void {
  if (typesConfigured) return;
  types.setTypeParser(1184, (v: string) => new Date(v).toISOString());
  types.setTypeParser(20, (v: string) => Number(v));
  typesConfigured = true;
}

type Row = QueryResultRow;

function str(v: unknown): string {
  return String(v);
}
function optionalStr(v: unknown): string | undefined {
  return v === null || v === undefined ? undefined : String(v);
}
function nullStr(v: unknown): string | null {
  return v === null || v === undefined ? null : String(v);
}
function bool(v: unknown): boolean {
  return Boolean(v);
}
function num(v: unknown): number {
  return Number(v);
}
function notFound(entity: string): Error {
  const err = new Error(`${entity} not found`) as Error & { status: number };
  err.status = 404;
  return err;
}

/* ------------------------------------------------------------------ mappers */

function mapUserRow(r: Row): UserRecord {
  const profile: Profile = {
    id: str(r.id),
    email: str(r.email),
    displayName: str(r.display_name),
    preferredLocale: str(r.preferred_locale) as Profile["preferredLocale"],
    role: str(r.role) as Profile["role"],
    onboarded: bool(r.onboarded),
    createdAt: str(r.created_at),
    updatedAt: str(r.updated_at),
  };
  const preferences: AccessibilityPreferences = {
    textScale: r.text_scale === null ? 1 : num(r.text_scale),
    contrastMode: (r.contrast_mode === null
      ? "normal"
      : str(r.contrast_mode)) as AccessibilityPreferences["contrastMode"],
    reducedMotion: r.reduced_motion === null ? false : bool(r.reduced_motion),
    captionsEnabled: r.captions_enabled === null ? true : bool(r.captions_enabled),
    preferredLanguage: (r.preferred_language === null
      ? "en"
      : str(r.preferred_language)) as AccessibilityPreferences["preferredLanguage"],
    outputMode: (r.output_mode === null
      ? "both"
      : str(r.output_mode)) as AccessibilityPreferences["outputMode"],
    speechRate: r.speech_rate === null ? 1 : num(r.speech_rate),
  };
  return {
    id: str(r.id),
    email: str(r.email),
    passwordHash: optionalStr(r.password_hash),
    profile,
    preferences,
  };
}

function mapFileRow(r: Row): UploadedFile {
  return {
    id: str(r.id),
    userId: str(r.user_id),
    originalName: str(r.original_name),
    storagePath: str(r.storage_path),
    mimeType: str(r.mime_type),
    sizeBytes: num(r.size_bytes),
    processingStatus: str(r.processing_status) as UploadedFile["processingStatus"],
    createdAt: str(r.created_at),
  };
}

function mapJobRow(r: Row): AiJob {
  return {
    id: str(r.id),
    userId: str(r.user_id),
    fileId: optionalStr(r.file_id),
    module: str(r.module) as AiJob["module"],
    taskType: str(r.task_type) as AiJob["taskType"],
    status: str(r.status) as AiJob["status"],
    inputOptions: (r.input_options as Record<string, unknown>) ?? {},
    result: (r.result as AiJob["result"]) ?? null,
    errorCode: nullStr(r.error_code),
    createdAt: str(r.created_at),
    completedAt: nullStr(r.completed_at),
  };
}

function mapBoardRow(r: Row): CommunicationBoard {
  return {
    id: str(r.id),
    userId: str(r.user_id),
    title: str(r.title),
    language: str(r.language) as CommunicationBoard["language"],
    createdAt: str(r.created_at),
  };
}

function mapItemRow(r: Row): BoardItem {
  return {
    id: str(r.id),
    boardId: str(r.board_id),
    userId: str(r.user_id),
    label: str(r.label),
    spokenText: str(r.spoken_text),
    symbol: str(r.symbol),
    position: num(r.position),
  };
}

function mapPhraseRow(r: Row): SavedPhrase {
  return {
    id: str(r.id),
    userId: str(r.user_id),
    phrase: str(r.phrase),
    category: str(r.category),
    createdAt: str(r.created_at),
  };
}

function mapReminderRow(r: Row): Reminder {
  return {
    id: str(r.id),
    userId: str(r.user_id),
    title: str(r.title),
    description: str(r.description),
    scheduledAt: str(r.scheduled_at),
    timezone: str(r.timezone),
    isCompleted: bool(r.is_completed),
  };
}

function mapFeedbackRow(r: Row): Feedback {
  return {
    id: str(r.id),
    userId: str(r.user_id),
    module: str(r.module) as Feedback["module"],
    rating: num(r.rating),
    comment: str(r.comment),
    createdAt: str(r.created_at),
  };
}

function mapActivityRow(r: Row): ActivityEntry {
  return {
    id: str(r.id),
    userId: str(r.user_id),
    module: str(r.module) as ActivityEntry["module"],
    action: str(r.action),
    detail: str(r.detail),
    createdAt: str(r.created_at),
  };
}

function strArr(v: unknown): string[] {
  return Array.isArray(v) ? v.map((item) => String(item)) : [];
}

function mapKnowledgeCategoryRow(r: Row): KnowledgeCategory {
  return {
    id: str(r.id),
    slug: str(r.slug),
    name: str(r.name),
    description: str(r.description),
    icon: str(r.icon),
    parentId: nullStr(r.parent_id),
    domain: str(r.domain) as KnowledgeCategory["domain"],
    sortOrder: num(r.sort_order),
  };
}

function mapReferenceRow(r: Row): ResearchReference {
  return {
    id: str(r.id),
    title: str(r.title),
    publishingOrganisation: str(r.publishing_organisation),
    url: str(r.url),
    publicationDate: str(r.publication_date),
    lastAccessedDate: str(r.last_accessed_date),
    lastVerifiedDate: str(r.last_verified_date),
    notes: str(r.notes),
  };
}

function mapTechnologyRow(r: Row): AssistiveTechnology {
  return {
    id: str(r.id),
    slug: str(r.slug),
    name: str(r.name),
    shortDefinition: str(r.short_definition),
    primaryCategory: str(r.primary_category) as KnowledgeCategoryId,
    categories: strArr(r.categories) as KnowledgeCategoryId[],
    techType: str(r.tech_type) as AssistiveTechnology["techType"],
    whatItDoes: str(r.what_it_does),
    howItWorks: str(r.how_it_works),
    functionalNeeds: strArr(r.functional_needs),
    whoFindsUseful: strArr(r.who_finds_useful),
    mainFeatures: strArr(r.main_features),
    practicalBenefits: strArr(r.practical_benefits),
    limitations: strArr(r.limitations),
    typesAndVariations: strArr(r.types_and_variations),
    trainingMaintenance: str(r.training_maintenance),
    compatibility: str(r.compatibility),
    accessAffordability: str(r.access_affordability),
    costTier: str(r.cost_tier) as AssistiveTechnology["costTier"],
    availabilityNote: str(r.availability_note),
    questionsToAsk: strArr(r.questions_to_ask),
    relatedSlugs: strArr(r.related_slugs),
    referenceIds: strArr(r.reference_ids),
    diagramKind: str(r.diagram_kind),
    mediaAlt: str(r.media_alt),
    mediaCaption: str(r.media_caption),
    mediaUrl: str(r.media_url),
    publicationStatus: str(r.publication_status) as AssistiveTechnology["publicationStatus"],
    lastVerifiedDate: str(r.last_verified_date),
    nextReviewDate: str(r.next_review_date),
    reviewedBy: str(r.reviewed_by),
    featured: bool(r.featured),
    createdAt: str(r.created_at),
    updatedAt: str(r.updated_at),
  };
}

function mapArticleRow(r: Row): EducationalArticle {
  return {
    id: str(r.id),
    slug: str(r.slug),
    title: str(r.title),
    section: str(r.section) as EducationalArticle["section"],
    topicCategory: str(r.topic_category),
    summary: str(r.summary),
    bodySections: (Array.isArray(r.body_sections) ? r.body_sections : []) as ArticleSection[],
    keyTakeaways: strArr(r.key_takeaways),
    referenceIds: strArr(r.reference_ids),
    language: str(r.language) as EducationalArticle["language"],
    publicationStatus: str(r.publication_status) as EducationalArticle["publicationStatus"],
    lastVerifiedDate: str(r.last_verified_date),
    nextReviewDate: str(r.next_review_date),
    reviewedBy: str(r.reviewed_by),
    featured: bool(r.featured),
    createdAt: str(r.created_at),
    updatedAt: str(r.updated_at),
  };
}

function mapResourceRow(r: Row): GovernmentResource {
  return {
    id: str(r.id),
    slug: str(r.slug),
    name: str(r.name),
    shortName: str(r.short_name),
    organisation: str(r.organisation),
    geographicScope: str(r.geographic_scope),
    resourceKind: str(r.resource_kind) as GovernmentResource["resourceKind"],
    whatItIs: str(r.what_it_is),
    purpose: str(r.purpose),
    eligibility: str(r.eligibility),
    applicationProcess: str(r.application_process),
    requiredDocuments: strArr(r.required_documents),
    officialUrl: str(r.official_url),
    referenceIds: strArr(r.reference_ids),
    publicationStatus: str(r.publication_status) as GovernmentResource["publicationStatus"],
    lastVerifiedDate: str(r.last_verified_date),
    nextReviewDate: str(r.next_review_date),
    reviewedBy: str(r.reviewed_by),
    createdAt: str(r.created_at),
    updatedAt: str(r.updated_at),
  };
}

function mapCampaignRow(r: Row): AwarenessCampaign {
  return {
    id: str(r.id),
    slug: str(r.slug),
    title: str(r.title),
    observanceType: str(r.observance_type) as AwarenessCampaign["observanceType"],
    organiser: str(r.organiser),
    dateWindow: str(r.date_window),
    location: str(r.location),
    summary: str(r.summary),
    howToParticipate: str(r.how_to_participate),
    officialUrl: str(r.official_url),
    isVerifiedActive: bool(r.is_verified_active),
    referenceIds: strArr(r.reference_ids),
    publicationStatus: str(r.publication_status) as AwarenessCampaign["publicationStatus"],
    lastVerifiedDate: str(r.last_verified_date),
    nextReviewDate: str(r.next_review_date),
    reviewedBy: str(r.reviewed_by),
    createdAt: str(r.created_at),
    updatedAt: str(r.updated_at),
  };
}

function mapReviewRow(r: Row): ContentReviewRecord {
  return {
    id: str(r.id),
    entityType: str(r.entity_type) as ContentReviewRecord["entityType"],
    entityId: str(r.entity_id),
    reviewerId: nullStr(r.reviewer_id),
    reviewerName: str(r.reviewer_name),
    fromStatus: str(r.from_status) as ContentReviewRecord["fromStatus"],
    toStatus: str(r.to_status) as ContentReviewRecord["toStatus"],
    outcome: str(r.outcome),
    changesMade: str(r.changes_made),
    nextReviewDate: str(r.next_review_date),
    createdAt: str(r.created_at),
  };
}

function mapContentFeedbackRow(r: Row): ContentFeedback {
  return {
    id: str(r.id),
    entityType: str(r.entity_type) as ContentFeedback["entityType"],
    entitySlug: str(r.entity_slug),
    feedbackCategory: str(r.feedback_category) as ContentFeedback["feedbackCategory"],
    message: str(r.message),
    moderationStatus: str(r.moderation_status) as ContentFeedback["moderationStatus"],
    moderatorNote: str(r.moderator_note),
    createdAt: str(r.created_at),
  };
}

/* --------------------------------------------------------------- repositories */

const USER_SELECT = `
  select u.id, u.email, u.display_name, u.preferred_locale, u.role,
         u.onboarded, u.password_hash, u.created_at, u.updated_at,
         p.text_scale, p.contrast_mode, p.reduced_motion, p.captions_enabled,
         p.preferred_language, p.output_mode, p.speech_rate
  from profiles u
  left join accessibility_preferences p on p.user_id = u.id
`;

export function createPostgresRepositories(connectionString: string): Repositories & { pool: Pool } {
  configureTypes();
  const pool = new PgPool({ connectionString, max: 10 });

  async function q<T extends Row = Row>(
    text: string,
    params: unknown[] = []
  ): Promise<T[]> {
    const res = await pool.query<T>(text, params as never[]);
    return res.rows;
  }
  async function one<T extends Row = Row>(
    text: string,
    params: unknown[] = []
  ): Promise<T | null> {
    const rows = await q<T>(text, params);
    return rows[0] ?? null;
  }

  const users: UserRepository = {
    async create(record) {
      await q(
        `insert into profiles
           (id, email, display_name, preferred_locale, role, onboarded, password_hash)
         values ($1, $2, $3, $4, $5, $6, $7)
         on conflict (id) do nothing`,
        [
          record.id,
          record.email,
          record.profile.displayName,
          record.profile.preferredLocale,
          record.profile.role,
          record.profile.onboarded,
          record.passwordHash ?? null,
        ]
      );
      await q(
        `insert into accessibility_preferences
           (user_id, text_scale, contrast_mode, reduced_motion,
            captions_enabled, preferred_language, output_mode, speech_rate)
         values ($1, $2, $3, $4, $5, $6, $7, $8)
         on conflict (user_id) do nothing`,
        [
          record.id,
          record.preferences.textScale,
          record.preferences.contrastMode,
          record.preferences.reducedMotion,
          record.preferences.captionsEnabled,
          record.preferences.preferredLanguage,
          record.preferences.outputMode,
          record.preferences.speechRate,
        ]
      );
      const created = await one(`${USER_SELECT} where u.id = $1`, [record.id]);
      if (!created) throw new Error("failed to create user record");
      return mapUserRow(created);
    },

    async findByEmail(email) {
      const row = await one(`${USER_SELECT} where lower(u.email) = lower($1)`, [
        email,
      ]);
      return row ? mapUserRow(row) : null;
    },

    async findById(id) {
      const row = await one(`${USER_SELECT} where u.id = $1`, [id]);
      return row ? mapUserRow(row) : null;
    },

    async updateProfile(id, patch) {
      const sets: string[] = [];
      const params: unknown[] = [];
      let i = 1;
      if (patch.displayName !== undefined) {
        sets.push(`display_name = $${i++}`);
        params.push(patch.displayName);
      }
      if (patch.preferredLocale !== undefined) {
        sets.push(`preferred_locale = $${i++}`);
        params.push(patch.preferredLocale);
      }
      if (patch.onboarded !== undefined) {
        sets.push(`onboarded = $${i++}`);
        params.push(patch.onboarded);
      }
      if (sets.length > 0) {
        params.push(id);
        await q(
          `update profiles set ${sets.join(", ")} where id = $${i}`,
          params
        );
      }
      const row = await one(`${USER_SELECT} where u.id = $1`, [id]);
      if (!row) throw new Error("user not found after update");
      return mapUserRow(row);
    },

    async updatePreferences(id, patch) {
      const sets: string[] = [];
      const params: unknown[] = [];
      let i = 1;
      const push = (col: string, value: unknown) => {
        sets.push(`${col} = $${i++}`);
        params.push(value);
      };
      if (patch.textScale !== undefined) push("text_scale", patch.textScale);
      if (patch.contrastMode !== undefined) push("contrast_mode", patch.contrastMode);
      if (patch.reducedMotion !== undefined) push("reduced_motion", patch.reducedMotion);
      if (patch.captionsEnabled !== undefined) push("captions_enabled", patch.captionsEnabled);
      if (patch.preferredLanguage !== undefined) push("preferred_language", patch.preferredLanguage);
      if (patch.outputMode !== undefined) push("output_mode", patch.outputMode);
      if (patch.speechRate !== undefined) push("speech_rate", patch.speechRate);

      if (sets.length > 0) {
        // Upsert: preferences row always exists for app-created users, but
        // be tolerant of legacy rows.
        params.push(id);
        const whereId = `$${i}`;
        await q(
          `insert into accessibility_preferences (user_id)
           values ($${i})
           on conflict (user_id) do nothing`,
          [id]
        );
        await q(
          `update accessibility_preferences set ${sets.join(", ")} where user_id = ${whereId}`,
          params
        );
      }
      const row = await one(`${USER_SELECT} where u.id = $1`, [id]);
      if (!row) throw new Error("user not found after preferences update");
      return mapUserRow(row);
    },

    async updatePasswordHash(id, hash) {
      await q(`update profiles set password_hash = $1 where id = $2`, [
        hash,
        id,
      ]);
    },

    async count() {
      const row = await one<{ n: string }>(`select count(*) as n from profiles`);
      return num(row?.n ?? 0);
    },
  };

  const files = {
    async create(file: UploadedFile): Promise<UploadedFile> {
      await q(
        `insert into uploaded_files
           (id, user_id, original_name, storage_path, mime_type, size_bytes, processing_status, created_at)
         values ($1,$2,$3,$4,$5,$6,$7,$8)`,
        [
          file.id,
          file.userId,
          file.originalName,
          file.storagePath,
          file.mimeType,
          file.sizeBytes,
          file.processingStatus,
          file.createdAt,
        ]
      );
      return file;
    },
    async findById(id: string): Promise<UploadedFile | null> {
      const row = await one(`select * from uploaded_files where id = $1`, [id]);
      return row ? mapFileRow(row) : null;
    },
    async listByUser(userId: string): Promise<UploadedFile[]> {
      const rows = await q(
        `select * from uploaded_files where user_id = $1 order by created_at desc`,
        [userId]
      );
      return rows.map(mapFileRow);
    },
    async updateStatus(id: string, status: UploadedFile["processingStatus"]): Promise<UploadedFile> {
      const row = await one(
        `update uploaded_files set processing_status = $1 where id = $2
         returning *`,
        [status, id]
      );
      if (!row) throw new Error("file not found");
      return mapFileRow(row);
    },
  };

  const jobs = {
    async create(job: AiJob): Promise<AiJob> {
      await q(
        `insert into ai_jobs
           (id, user_id, file_id, module, task_type, status,
            input_options, result, error_code, created_at, completed_at)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
        [
          job.id,
          job.userId,
          job.fileId ?? null,
          job.module,
          job.taskType,
          job.status,
          JSON.stringify(job.inputOptions),
          job.result ? JSON.stringify(job.result) : null,
          job.errorCode,
          job.createdAt,
          job.completedAt,
        ]
      );
      return job;
    },
    async findById(id: string): Promise<AiJob | null> {
      const row = await one(`select * from ai_jobs where id = $1`, [id]);
      return row ? mapJobRow(row) : null;
    },
    async listByUser(
      userId: string,
      opts: { module?: string; limit?: number } = {}
    ): Promise<AiJob[]> {
      const params: unknown[] = [userId];
      let where = `user_id = $1`;
      if (opts.module) {
        params.push(opts.module);
        where += ` and module = $${params.length}`;
      }
      if (opts.limit) {
        params.push(opts.limit);
        const rows = await q(
          `select * from ai_jobs where ${where}
           order by created_at desc limit $${params.length}`,
          params
        );
        return rows.map(mapJobRow);
      }
      const rows = await q(
        `select * from ai_jobs where ${where} order by created_at desc`,
        params
      );
      return rows.map(mapJobRow);
    },
    async update(id: string, patch: Partial<AiJob>): Promise<AiJob> {
      const sets: string[] = [];
      const params: unknown[] = [];
      let i = 1;
      const push = (col: string, value: unknown) => {
        sets.push(`${col} = $${i++}`);
        params.push(value);
      };
      if (patch.status !== undefined) push("status", patch.status);
      if (patch.result !== undefined)
        push("result", patch.result === null ? null : JSON.stringify(patch.result));
      if (patch.errorCode !== undefined) push("error_code", patch.errorCode);
      if (patch.completedAt !== undefined) push("completed_at", patch.completedAt);
      if (sets.length === 0) {
        const current = await one(`select * from ai_jobs where id = $1`, [id]);
        if (!current) throw new Error("AI job not found");
        return mapJobRow(current);
      }
      params.push(id);
      const row = await one(
        `update ai_jobs set ${sets.join(", ")} where id = $${i} returning *`,
        params
      );
      if (!row) throw new Error("AI job not found");
      return mapJobRow(row);
    },
  };

  const boards = {
    async create(board: CommunicationBoard): Promise<CommunicationBoard> {
      await q(
        `insert into communication_boards (id, user_id, title, language, created_at)
         values ($1,$2,$3,$4,$5)`,
        [board.id, board.userId, board.title, board.language, board.createdAt]
      );
      return board;
    },
    async findById(id: string): Promise<CommunicationBoard | null> {
      const row = await one(`select * from communication_boards where id = $1`, [id]);
      return row ? mapBoardRow(row) : null;
    },
    async listByUser(userId: string): Promise<CommunicationBoard[]> {
      const rows = await q(
        `select * from communication_boards where user_id = $1
         order by created_at desc`,
        [userId]
      );
      return rows.map(mapBoardRow);
    },
    async update(id: string, patch: Partial<CommunicationBoard>): Promise<CommunicationBoard> {
      const sets: string[] = [];
      const params: unknown[] = [];
      let i = 1;
      if (patch.title !== undefined) {
        sets.push(`title = $${i++}`);
        params.push(patch.title);
      }
      if (patch.language !== undefined) {
        sets.push(`language = $${i++}`);
        params.push(patch.language);
      }
      params.push(id);
      const row = await one(
        `update communication_boards set ${sets.join(", ")} where id = $${i} returning *`,
        params
      );
      if (!row) throw new Error("Board not found");
      return mapBoardRow(row);
    },
    async delete(id: string): Promise<void> {
      await q(`delete from communication_boards where id = $1`, [id]);
    },
  };

  const boardItems = {
    async create(item: BoardItem): Promise<BoardItem> {
      await q(
        `insert into board_items (id, board_id, user_id, label, spoken_text, symbol, position)
         values ($1,$2,$3,$4,$5,$6,$7)`,
        [item.id, item.boardId, item.userId, item.label, item.spokenText, item.symbol, item.position]
      );
      return item;
    },
    async findById(id: string): Promise<BoardItem | null> {
      const row = await one(`select * from board_items where id = $1`, [id]);
      return row ? mapItemRow(row) : null;
    },
    async listByBoard(boardId: string): Promise<BoardItem[]> {
      const rows = await q(
        `select * from board_items where board_id = $1 order by position asc`,
        [boardId]
      );
      return rows.map(mapItemRow);
    },
    async update(id: string, patch: Partial<BoardItem>): Promise<BoardItem> {
      const sets: string[] = [];
      const params: unknown[] = [];
      let i = 1;
      const push = (col: string, value: unknown) => {
        sets.push(`${col} = $${i++}`);
        params.push(value);
      };
      if (patch.label !== undefined) push("label", patch.label);
      if (patch.spokenText !== undefined) push("spoken_text", patch.spokenText);
      if (patch.symbol !== undefined) push("symbol", patch.symbol);
      if (patch.position !== undefined) push("position", patch.position);
      params.push(id);
      const row = await one(
        `update board_items set ${sets.join(", ")} where id = $${i} returning *`,
        params
      );
      if (!row) throw new Error("Board item not found");
      return mapItemRow(row);
    },
    async delete(id: string): Promise<void> {
      await q(`delete from board_items where id = $1`, [id]);
    },
    async maxPosition(boardId: string): Promise<number> {
      const row = await one<{ m: number | null }>(
        `select max(position) as m from board_items where board_id = $1`,
        [boardId]
      );
      return num(row?.m ?? 0);
    },
  };

  const phrases = {
    async create(phrase: SavedPhrase): Promise<SavedPhrase> {
      await q(
        `insert into saved_phrases (id, user_id, phrase, category, created_at)
         values ($1,$2,$3,$4,$5)`,
        [phrase.id, phrase.userId, phrase.phrase, phrase.category, phrase.createdAt]
      );
      return phrase;
    },
    async findById(id: string): Promise<SavedPhrase | null> {
      const row = await one(`select * from saved_phrases where id = $1`, [id]);
      return row ? mapPhraseRow(row) : null;
    },
    async listByUser(userId: string): Promise<SavedPhrase[]> {
      const rows = await q(
        `select * from saved_phrases where user_id = $1 order by created_at desc`,
        [userId]
      );
      return rows.map(mapPhraseRow);
    },
    async delete(id: string): Promise<void> {
      await q(`delete from saved_phrases where id = $1`, [id]);
    },
  };

  const reminders = {
    async create(reminder: Reminder): Promise<Reminder> {
      await q(
        `insert into reminders (id, user_id, title, description, scheduled_at, timezone, is_completed)
         values ($1,$2,$3,$4,$5,$6,$7)`,
        [
          reminder.id,
          reminder.userId,
          reminder.title,
          reminder.description,
          reminder.scheduledAt,
          reminder.timezone,
          reminder.isCompleted,
        ]
      );
      return reminder;
    },
    async findById(id: string): Promise<Reminder | null> {
      const row = await one(`select * from reminders where id = $1`, [id]);
      return row ? mapReminderRow(row) : null;
    },
    async listByUser(userId: string): Promise<Reminder[]> {
      const rows = await q(
        `select * from reminders where user_id = $1 order by scheduled_at asc`,
        [userId]
      );
      return rows.map(mapReminderRow);
    },
    async update(id: string, patch: Partial<Reminder>): Promise<Reminder> {
      const sets: string[] = [];
      const params: unknown[] = [];
      let i = 1;
      const push = (col: string, value: unknown) => {
        sets.push(`${col} = $${i++}`);
        params.push(value);
      };
      if (patch.title !== undefined) push("title", patch.title);
      if (patch.description !== undefined) push("description", patch.description);
      if (patch.scheduledAt !== undefined) push("scheduled_at", patch.scheduledAt);
      if (patch.timezone !== undefined) push("timezone", patch.timezone);
      if (patch.isCompleted !== undefined) push("is_completed", patch.isCompleted);
      params.push(id);
      const row = await one(
        `update reminders set ${sets.join(", ")} where id = $${i} returning *`,
        params
      );
      if (!row) throw new Error("Reminder not found");
      return mapReminderRow(row);
    },
    async delete(id: string): Promise<void> {
      await q(`delete from reminders where id = $1`, [id]);
    },
  };

  const feedback = {
    async create(entry: Feedback): Promise<Feedback> {
      await q(
        `insert into feedback (id, user_id, module, rating, comment, created_at)
         values ($1,$2,$3,$4,$5,$6)`,
        [entry.id, entry.userId, entry.module, entry.rating, entry.comment, entry.createdAt]
      );
      return entry;
    },
    async listByUser(userId: string): Promise<Feedback[]> {
      const rows = await q(
        `select * from feedback where user_id = $1 order by created_at desc`,
        [userId]
      );
      return rows.map(mapFeedbackRow);
    },
  };

  const activity = {
    async create(entry: ActivityEntry): Promise<ActivityEntry> {
      await q(
        `insert into activity_history (id, user_id, module, action, detail, created_at)
         values ($1,$2,$3,$4,$5,$6)`,
        [entry.id, entry.userId, entry.module, entry.action, entry.detail, entry.createdAt]
      );
      return entry;
    },
    async listByUser(
      userId: string,
      opts: { module?: string; limit?: number } = {}
    ): Promise<ActivityEntry[]> {
      const params: unknown[] = [userId];
      let where = `user_id = $1`;
      if (opts.module) {
        params.push(opts.module);
        where += ` and module = $${params.length}`;
      }
      let sql = `select * from activity_history where ${where} order by created_at desc`;
      if (opts.limit) {
        params.push(opts.limit);
        sql += ` limit $${params.length}`;
      }
      const rows = await q(sql, params);
      return rows.map(mapActivityRow);
    },
    async delete(id: string): Promise<void> {
      await q(`delete from activity_history where id = $1`, [id]);
    },
    async deleteByUser(userId: string): Promise<void> {
      await q(`delete from activity_history where user_id = $1`, [userId]);
    },
  };

  const contact = {
    async create(message: ContactMessage): Promise<ContactMessage> {
      await q(
        `insert into contact_messages (id, name, email, subject, message, created_at)
         values ($1,$2,$3,$4,$5,$6)`,
        [message.id, message.name, message.email, message.subject, message.message, message.createdAt]
      );
      return message;
    },
  };

  const tokens = {
    // Process-scoped denylist (unchanged from Phase 2). Multi-instance
    // deployments need shared storage — Phase 4 hardening.
    revoked: new Map<string, number>(),
    async add(jti: string, expiresAtMs: number): Promise<void> {
      const nowMs = Date.now();
      for (const [key, exp] of this.revoked) {
        if (exp < nowMs) this.revoked.delete(key);
      }
      this.revoked.set(jti, expiresAtMs);
    },
    async has(jti: string): Promise<boolean> {
      return this.revoked.has(jti);
    },
  };

  async function wipeAssistantData(client: PoolClient): Promise<void> {
    await client.query(`
      delete from contact_messages;
      delete from activity_history;
      delete from feedback;
      delete from reminders;
      delete from saved_phrases;
      delete from board_items;
      delete from communication_boards;
      delete from ai_jobs;
      delete from uploaded_files;
    `);
  }

  /** Demo seed — mirrors the in-memory adapter's Phase 1 demo data. */
  async function seedDemoAssistantData(client: PoolClient): Promise<void> {
    const demo = await client.query(
      `select id from profiles where lower(email) = 'demo@accessbridge.ai'`
    );
    if (demo.rows.length === 0) return;
    const demoId = str(demo.rows[0]!.id);

    const boards = await client.query(
      `select count(*) as n from communication_boards where user_id = $1`,
      [demoId]
    );
    if (num(boards.rows[0]!.n) > 0) return; // already seeded

    const t = Date.now();
    const iso = (offsetMs: number) => new Date(t + offsetMs).toISOString();

    const boardId = `brd_seed${t.toString(36)}`;
    await client.query(
      `insert into communication_boards (id, user_id, title, language, created_at)
       values ($1,$2,$3,$4,$5)`,
      [boardId, demoId, "My everyday board", "en", iso(0)]
    );

    const items: Array<[string, string, string]> = [
      ["Water", "I would like some water", "💧"],
      ["Food", "I am hungry", "🍽️"],
      ["Rest", "I need a short rest", "🛏️"],
      ["Pain", "I am in pain", "🤒"],
      ["Bathroom", "I need the bathroom", "🚻"],
      ["Help", "I need some help", "🙋"],
      ["Family", "I want to call family", "👨‍👩‍👧"],
      ["Outside", "I would like to go outside", "🌳"],
    ];
    for (let i = 0; i < items.length; i++) {
      const [label, spoken, symbol] = items[i]!;
      await client.query(
        `insert into board_items (id, board_id, user_id, label, spoken_text, symbol, position)
         values ($1,$2,$3,$4,$5,$6,$7)`,
        [`itm_seed${t.toString(36)}${i}`, boardId, demoId, label, spoken, symbol, i + 1]
      );
    }

    const phrases: Array<[string, string]> = [
      ["Please repeat that slowly", "clear"],
      ["I understand", "clear"],
      ["Thank you", "social"],
    ];
    for (let i = 0; i < phrases.length; i++) {
      const [phrase, category] = phrases[i]!;
      await client.query(
        `insert into saved_phrases (id, user_id, phrase, category, created_at)
         values ($1,$2,$3,$4,$5)`,
        [`phr_seed${t.toString(36)}${i}`, demoId, phrase, category, iso(i * 1000)]
      );
    }

    const reminders: Array<[string, string, number, boolean]> = [
      ["Take medicines", "Daily reminder after breakfast", -30 * 60 * 1000, true],
      ["Call family", "Evening check-in call", 30 * 60 * 1000, false],
      ["Drink water", "Keep hydrated through the day", 90 * 60 * 1000, false],
    ];
    for (let i = 0; i < reminders.length; i++) {
      const [title, description, offsetMs, done] = reminders[i]!;
      await client.query(
        `insert into reminders (id, user_id, title, description, scheduled_at, timezone, is_completed)
         values ($1,$2,$3,$4,$5,$6,$7)`,
        [`rem_seed${t.toString(36)}${i}`, demoId, title, description, iso(offsetMs), "Asia/Kolkata", done]
      );
    }

    const activities: Array<[string, string, string, number]> = [
      ["general", "Signed in", "Demo session started", -2 * 60 * 60 * 1000],
      ["vision", "Image described", "vision-demo-01.png", -60 * 60 * 1000],
      ["vision", "Image described", "receipt.jpg", -45 * 60 * 1000],
      ["communication", "Board used", "My everyday board · Water", -20 * 60 * 1000],
      ["communication", "Phrase spoken", "Please repeat that slowly", -10 * 60 * 1000],
    ];
    for (let i = 0; i < activities.length; i++) {
      const [module, action, detail, offsetMs] = activities[i]!;
      await client.query(
        `insert into activity_history (id, user_id, module, action, detail, created_at)
         values ($1,$2,$3,$4,$5,$6)`,
        [`act_seed${t.toString(36)}${i}`, demoId, module, action, detail, iso(offsetMs + i)]
      );
    }
  }

  async function seedDemoUserShell(client: PoolClient): Promise<void> {
    const existing = await client.query(
      `select id from profiles where lower(email) = 'demo@accessbridge.ai'`
    );
    if (existing.rows.length > 0) return;
    const id = `usr_demo${Date.now().toString(36)}`;
    await client.query(
      `insert into profiles (id, email, display_name, preferred_locale, role, onboarded)
       values ($1,'demo@accessbridge.ai','Demo User','en','admin',true)`,
      [id]
    );
    await client.query(
      `insert into accessibility_preferences
         (user_id, text_scale, contrast_mode, captions_enabled, output_mode)
       values ($1, 1.1, 'normal', true, 'both')`,
      [id]
    );
  }

  const knowledge: KnowledgeRepository = {
    async listCategories() {
      const rows = await q(`select * from knowledge_categories order by sort_order asc`);
      return rows.map(mapKnowledgeCategoryRow);
    },
    async listReferences() {
      const rows = await q(`select * from research_references order by title asc`);
      return rows.map(mapReferenceRow);
    },
    async getReferenceById(id) {
      const row = await one(`select * from research_references where id = $1`, [id]);
      return row ? mapReferenceRow(row) : null;
    },
    async upsertReference(ref) {
      const rows = await q(
        `insert into research_references
           (id, title, publishing_organisation, url, publication_date, last_accessed_date, last_verified_date, notes)
         values ($1,$2,$3,$4,$5,$6,$7,$8)
         on conflict (id) do update set
           title = excluded.title,
           publishing_organisation = excluded.publishing_organisation,
           url = excluded.url,
           publication_date = excluded.publication_date,
           last_accessed_date = excluded.last_accessed_date,
           last_verified_date = excluded.last_verified_date,
           notes = excluded.notes
         returning *`,
        [
          ref.id,
          ref.title,
          ref.publishingOrganisation,
          ref.url,
          ref.publicationDate,
          ref.lastAccessedDate,
          ref.lastVerifiedDate,
          ref.notes,
        ]
      );
      return mapReferenceRow(rows[0]!);
    },

    async listTechnologies(opts) {
      const rows = opts?.includeAllStatuses
        ? await q(`select * from assistive_technologies order by name asc`)
        : await q(`select * from assistive_technologies where publication_status = 'published' order by name asc`);
      return rows.map(mapTechnologyRow);
    },
    async findTechnologyBySlug(slug, includeAllStatuses) {
      const row = includeAllStatuses
        ? await one(`select * from assistive_technologies where slug = $1`, [slug])
        : await one(
            `select * from assistive_technologies where slug = $1 and publication_status = 'published'`,
            [slug]
          );
      return row ? mapTechnologyRow(row) : null;
    },
    async findTechnologyById(id) {
      const row = await one(`select * from assistive_technologies where id = $1`, [id]);
      return row ? mapTechnologyRow(row) : null;
    },
    async saveTechnology(tech) {
      const rows = await q(
        `insert into assistive_technologies (
           id, slug, name, short_definition, primary_category, categories, tech_type,
           what_it_does, how_it_works, functional_needs, who_finds_useful, main_features,
           practical_benefits, limitations, types_and_variations, training_maintenance,
           compatibility, access_affordability, cost_tier, availability_note,
           questions_to_ask, related_slugs, reference_ids, diagram_kind,
           media_alt, media_caption, media_url, publication_status,
           last_verified_date, next_review_date, reviewed_by, featured
         ) values (
           $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26,$27,$28,$29,$30,$31,$32
         )
         on conflict (id) do update set
           slug = excluded.slug,
           name = excluded.name,
           short_definition = excluded.short_definition,
           primary_category = excluded.primary_category,
           categories = excluded.categories,
           tech_type = excluded.tech_type,
           what_it_does = excluded.what_it_does,
           how_it_works = excluded.how_it_works,
           functional_needs = excluded.functional_needs,
           who_finds_useful = excluded.who_finds_useful,
           main_features = excluded.main_features,
           practical_benefits = excluded.practical_benefits,
           limitations = excluded.limitations,
           types_and_variations = excluded.types_and_variations,
           training_maintenance = excluded.training_maintenance,
           compatibility = excluded.compatibility,
           access_affordability = excluded.access_affordability,
           cost_tier = excluded.cost_tier,
           availability_note = excluded.availability_note,
           questions_to_ask = excluded.questions_to_ask,
           related_slugs = excluded.related_slugs,
           reference_ids = excluded.reference_ids,
           diagram_kind = excluded.diagram_kind,
           media_alt = excluded.media_alt,
           media_caption = excluded.media_caption,
           media_url = excluded.media_url,
           publication_status = excluded.publication_status,
           last_verified_date = excluded.last_verified_date,
           next_review_date = excluded.next_review_date,
           reviewed_by = excluded.reviewed_by,
           featured = excluded.featured
         returning *`,
        [
          tech.id,
          tech.slug,
          tech.name,
          tech.shortDefinition,
          tech.primaryCategory,
          tech.categories,
          tech.techType,
          tech.whatItDoes,
          tech.howItWorks,
          tech.functionalNeeds,
          tech.whoFindsUseful,
          tech.mainFeatures,
          tech.practicalBenefits,
          tech.limitations,
          tech.typesAndVariations,
          tech.trainingMaintenance,
          tech.compatibility,
          tech.accessAffordability,
          tech.costTier,
          tech.availabilityNote,
          tech.questionsToAsk,
          tech.relatedSlugs,
          tech.referenceIds,
          tech.diagramKind,
          tech.mediaAlt,
          tech.mediaCaption,
          tech.mediaUrl,
          tech.publicationStatus,
          tech.lastVerifiedDate,
          tech.nextReviewDate,
          tech.reviewedBy,
          tech.featured,
        ]
      );
      return mapTechnologyRow(rows[0]!);
    },
    async deleteTechnology(id) {
      const res = await pool.query(`delete from assistive_technologies where id = $1`, [id]);
      if ((res.rowCount ?? 0) === 0) throw notFound("Technology");
    },

    async listArticles(opts) {
      const clauses: string[] = [];
      const params: unknown[] = [];
      if (!opts?.includeAllStatuses) {
        clauses.push(`publication_status = 'published'`);
      }
      if (opts?.section) {
        params.push(opts.section);
        clauses.push(`section = $${params.length}`);
      }
      const where = clauses.length ? `where ${clauses.join(" and ")}` : "";
      const rows = await q(`select * from educational_articles ${where} order by created_at desc`, params);
      return rows.map(mapArticleRow);
    },
    async findArticleBySlug(slug, includeAllStatuses) {
      const row = includeAllStatuses
        ? await one(`select * from educational_articles where slug = $1`, [slug])
        : await one(
            `select * from educational_articles where slug = $1 and publication_status = 'published'`,
            [slug]
          );
      return row ? mapArticleRow(row) : null;
    },
    async findArticleById(id) {
      const row = await one(`select * from educational_articles where id = $1`, [id]);
      return row ? mapArticleRow(row) : null;
    },
    async saveArticle(article) {
      const rows = await q(
        `insert into educational_articles (
           id, slug, title, section, topic_category, summary, body_sections,
           key_takeaways, reference_ids, language, publication_status,
           last_verified_date, next_review_date, reviewed_by, featured
         ) values ($1,$2,$3,$4,$5,$6,$7::jsonb,$8,$9,$10,$11,$12,$13,$14,$15)
         on conflict (id) do update set
           slug = excluded.slug,
           title = excluded.title,
           section = excluded.section,
           topic_category = excluded.topic_category,
           summary = excluded.summary,
           body_sections = excluded.body_sections,
           key_takeaways = excluded.key_takeaways,
           reference_ids = excluded.reference_ids,
           language = excluded.language,
           publication_status = excluded.publication_status,
           last_verified_date = excluded.last_verified_date,
           next_review_date = excluded.next_review_date,
           reviewed_by = excluded.reviewed_by,
           featured = excluded.featured
         returning *`,
        [
          article.id,
          article.slug,
          article.title,
          article.section,
          article.topicCategory,
          article.summary,
          JSON.stringify(article.bodySections),
          article.keyTakeaways,
          article.referenceIds,
          article.language,
          article.publicationStatus,
          article.lastVerifiedDate,
          article.nextReviewDate,
          article.reviewedBy,
          article.featured,
        ]
      );
      return mapArticleRow(rows[0]!);
    },
    async deleteArticle(id) {
      const res = await pool.query(`delete from educational_articles where id = $1`, [id]);
      if ((res.rowCount ?? 0) === 0) throw notFound("Article");
    },

    async listResources(opts) {
      const rows = opts?.includeAllStatuses
        ? await q(`select * from government_resources order by name asc`)
        : await q(`select * from government_resources where publication_status = 'published' order by name asc`);
      return rows.map(mapResourceRow);
    },
    async findResourceBySlug(slug, includeAllStatuses) {
      const row = includeAllStatuses
        ? await one(`select * from government_resources where slug = $1`, [slug])
        : await one(
            `select * from government_resources where slug = $1 and publication_status = 'published'`,
            [slug]
          );
      return row ? mapResourceRow(row) : null;
    },
    async findResourceById(id) {
      const row = await one(`select * from government_resources where id = $1`, [id]);
      return row ? mapResourceRow(row) : null;
    },
    async saveResource(resource) {
      const rows = await q(
        `insert into government_resources (
           id, slug, name, short_name, organisation, geographic_scope, resource_kind,
           what_it_is, purpose, eligibility, application_process, required_documents,
           official_url, reference_ids, publication_status, last_verified_date,
           next_review_date, reviewed_by
         ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18)
         on conflict (id) do update set
           slug = excluded.slug,
           name = excluded.name,
           short_name = excluded.short_name,
           organisation = excluded.organisation,
           geographic_scope = excluded.geographic_scope,
           resource_kind = excluded.resource_kind,
           what_it_is = excluded.what_it_is,
           purpose = excluded.purpose,
           eligibility = excluded.eligibility,
           application_process = excluded.application_process,
           required_documents = excluded.required_documents,
           official_url = excluded.official_url,
           reference_ids = excluded.reference_ids,
           publication_status = excluded.publication_status,
           last_verified_date = excluded.last_verified_date,
           next_review_date = excluded.next_review_date,
           reviewed_by = excluded.reviewed_by
         returning *`,
        [
          resource.id,
          resource.slug,
          resource.name,
          resource.shortName,
          resource.organisation,
          resource.geographicScope,
          resource.resourceKind,
          resource.whatItIs,
          resource.purpose,
          resource.eligibility,
          resource.applicationProcess,
          resource.requiredDocuments,
          resource.officialUrl,
          resource.referenceIds,
          resource.publicationStatus,
          resource.lastVerifiedDate,
          resource.nextReviewDate,
          resource.reviewedBy,
        ]
      );
      return mapResourceRow(rows[0]!);
    },
    async deleteResource(id) {
      const res = await pool.query(`delete from government_resources where id = $1`, [id]);
      if ((res.rowCount ?? 0) === 0) throw notFound("Resource");
    },

    async listCampaigns(opts) {
      const rows = opts?.includeAllStatuses
        ? await q(`select * from awareness_campaigns order by created_at desc`)
        : await q(`select * from awareness_campaigns where publication_status = 'published' order by created_at desc`);
      return rows.map(mapCampaignRow);
    },
    async findCampaignById(id) {
      const row = await one(`select * from awareness_campaigns where id = $1`, [id]);
      return row ? mapCampaignRow(row) : null;
    },
    async saveCampaign(campaign) {
      const rows = await q(
        `insert into awareness_campaigns (
           id, slug, title, observance_type, organiser, date_window, location,
           summary, how_to_participate, official_url, is_verified_active,
           reference_ids, publication_status, last_verified_date, next_review_date, reviewed_by
         ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)
         on conflict (id) do update set
           slug = excluded.slug,
           title = excluded.title,
           observance_type = excluded.observance_type,
           organiser = excluded.organiser,
           date_window = excluded.date_window,
           location = excluded.location,
           summary = excluded.summary,
           how_to_participate = excluded.how_to_participate,
           official_url = excluded.official_url,
           is_verified_active = excluded.is_verified_active,
           reference_ids = excluded.reference_ids,
           publication_status = excluded.publication_status,
           last_verified_date = excluded.last_verified_date,
           next_review_date = excluded.next_review_date,
           reviewed_by = excluded.reviewed_by
         returning *`,
        [
          campaign.id,
          campaign.slug,
          campaign.title,
          campaign.observanceType,
          campaign.organiser,
          campaign.dateWindow,
          campaign.location,
          campaign.summary,
          campaign.howToParticipate,
          campaign.officialUrl,
          campaign.isVerifiedActive,
          campaign.referenceIds,
          campaign.publicationStatus,
          campaign.lastVerifiedDate,
          campaign.nextReviewDate,
          campaign.reviewedBy,
        ]
      );
      return mapCampaignRow(rows[0]!);
    },
    async deleteCampaign(id) {
      const res = await pool.query(`delete from awareness_campaigns where id = $1`, [id]);
      if ((res.rowCount ?? 0) === 0) throw notFound("Campaign");
    },

    async listReviews(opts) {
      const clauses: string[] = [];
      const params: unknown[] = [];
      if (opts?.entityType) {
        params.push(opts.entityType);
        clauses.push(`entity_type = $${params.length}`);
      }
      if (opts?.entityId) {
        params.push(opts.entityId);
        clauses.push(`entity_id = $${params.length}`);
      }
      const where = clauses.length ? `where ${clauses.join(" and ")}` : "";
      const rows = await q(`select * from content_reviews ${where} order by created_at desc`, params);
      return rows.map(mapReviewRow);
    },
    async createReview(record) {
      const rows = await q(
        `insert into content_reviews
           (id, entity_type, entity_id, reviewer_id, reviewer_name, from_status, to_status, outcome, changes_made, next_review_date)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
         returning *`,
        [
          record.id,
          record.entityType,
          record.entityId,
          record.reviewerId,
          record.reviewerName,
          record.fromStatus,
          record.toStatus,
          record.outcome,
          record.changesMade,
          record.nextReviewDate,
        ]
      );
      return mapReviewRow(rows[0]!);
    },

    async listContentFeedback() {
      const rows = await q(`select * from content_feedback order by created_at desc`);
      return rows.map(mapContentFeedbackRow);
    },
    async findContentFeedbackById(id) {
      const row = await one(`select * from content_feedback where id = $1`, [id]);
      return row ? mapContentFeedbackRow(row) : null;
    },
    async createContentFeedback(entry) {
      const rows = await q(
        `insert into content_feedback (id, entity_type, entity_slug, feedback_category, message, moderation_status, moderator_note)
         values ($1,$2,$3,$4,$5,$6,$7)
         returning *`,
        [
          entry.id,
          entry.entityType,
          entry.entitySlug,
          entry.feedbackCategory,
          entry.message,
          entry.moderationStatus,
          entry.moderatorNote,
        ]
      );
      return mapContentFeedbackRow(rows[0]!);
    },
    async updateContentFeedback(id, patch) {
      const rows = await q(
        `update content_feedback
         set moderation_status = $2,
             moderator_note = coalesce($3, moderator_note)
         where id = $1
         returning *`,
        [id, patch.moderationStatus, patch.moderatorNote ?? null]
      );
      if (!rows[0]) throw notFound("Content feedback");
      return mapContentFeedbackRow(rows[0]);
    },
  };

  async function seedKnowledgeIfEmpty(client: PoolClient): Promise<void> {
    const existing = await client.query(`select count(*) as n from knowledge_categories`);
    if (num(existing.rows[0]!.n) > 0) return;

    for (const c of SEED_CATEGORIES) {
      await client.query(
        `insert into knowledge_categories (id, slug, name, description, icon, parent_id, domain, sort_order)
         values ($1,$2,$3,$4,$5,$6,$7,$8) on conflict (id) do nothing`,
        [c.id, c.slug, c.name, c.description, c.icon, c.parentId ?? null, c.domain, c.sortOrder]
      );
    }
    for (const r of SEED_REFERENCES) {
      await client.query(
        `insert into research_references (id, title, publishing_organisation, url, publication_date, last_accessed_date, last_verified_date, notes)
         values ($1,$2,$3,$4,$5,$6,$7,$8) on conflict (id) do nothing`,
        [r.id, r.title, r.publishingOrganisation, r.url, r.publicationDate, r.lastAccessedDate, r.lastVerifiedDate, r.notes]
      );
    }
    for (const tech of SEED_TECHNOLOGIES) {
      await client.query(
        `insert into assistive_technologies (
           id, slug, name, short_definition, primary_category, categories, tech_type,
           what_it_does, how_it_works, functional_needs, who_finds_useful, main_features,
           practical_benefits, limitations, types_and_variations, training_maintenance,
           compatibility, access_affordability, cost_tier, availability_note,
           questions_to_ask, related_slugs, reference_ids, diagram_kind,
           media_alt, media_caption, media_url, publication_status,
           last_verified_date, next_review_date, reviewed_by, featured
         ) values (
           $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26,$27,$28,$29,$30,$31,$32
         ) on conflict (id) do nothing`,
        [
          tech.id, tech.slug, tech.name, tech.shortDefinition, tech.primaryCategory, tech.categories, tech.techType,
          tech.whatItDoes, tech.howItWorks, tech.functionalNeeds, tech.whoFindsUseful, tech.mainFeatures,
          tech.practicalBenefits, tech.limitations, tech.typesAndVariations, tech.trainingMaintenance,
          tech.compatibility, tech.accessAffordability, tech.costTier, tech.availabilityNote,
          tech.questionsToAsk, tech.relatedSlugs, tech.referenceIds, tech.diagramKind,
          tech.mediaAlt, tech.mediaCaption, tech.mediaUrl, tech.publicationStatus,
          tech.lastVerifiedDate, tech.nextReviewDate, tech.reviewedBy, tech.featured,
        ]
      );
    }
    for (const article of SEED_ARTICLES) {
      await client.query(
        `insert into educational_articles (
           id, slug, title, section, topic_category, summary, body_sections,
           key_takeaways, reference_ids, language, publication_status,
           last_verified_date, next_review_date, reviewed_by, featured
         ) values ($1,$2,$3,$4,$5,$6,$7::jsonb,$8,$9,$10,$11,$12,$13,$14,$15) on conflict (id) do nothing`,
        [
          article.id, article.slug, article.title, article.section, article.topicCategory,
          article.summary, JSON.stringify(article.bodySections), article.keyTakeaways,
          article.referenceIds, article.language, article.publicationStatus,
          article.lastVerifiedDate, article.nextReviewDate, article.reviewedBy, article.featured,
        ]
      );
    }
    for (const resource of SEED_RESOURCES) {
      await client.query(
        `insert into government_resources (
           id, slug, name, short_name, organisation, geographic_scope, resource_kind,
           what_it_is, purpose, eligibility, application_process, required_documents,
           official_url, reference_ids, publication_status, last_verified_date,
           next_review_date, reviewed_by
         ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18) on conflict (id) do nothing`,
        [
          resource.id, resource.slug, resource.name, resource.shortName, resource.organisation,
          resource.geographicScope, resource.resourceKind, resource.whatItIs, resource.purpose,
          resource.eligibility, resource.applicationProcess, resource.requiredDocuments,
          resource.officialUrl, resource.referenceIds, resource.publicationStatus,
          resource.lastVerifiedDate, resource.nextReviewDate, resource.reviewedBy,
        ]
      );
    }
    for (const campaign of SEED_CAMPAIGNS) {
      await client.query(
        `insert into awareness_campaigns (
           id, slug, title, observance_type, organiser, date_window, location,
           summary, how_to_participate, official_url, is_verified_active,
           reference_ids, publication_status, last_verified_date, next_review_date, reviewed_by
         ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16) on conflict (id) do nothing`,
        [
          campaign.id, campaign.slug, campaign.title, campaign.observanceType, campaign.organiser,
          campaign.dateWindow, campaign.location, campaign.summary, campaign.howToParticipate,
          campaign.officialUrl, campaign.isVerifiedActive, campaign.referenceIds,
          campaign.publicationStatus, campaign.lastVerifiedDate, campaign.nextReviewDate, campaign.reviewedBy,
        ]
      );
    }
  }

  const repos: Repositories & { pool: Pool } = {
    users,
    files,
    jobs,
    boards,
    boardItems,
    phrases,
    reminders,
    feedback,
    activity,
    contact,
    knowledge,
    tokens,

    async resetDemoData() {
      const client = await pool.connect();
      try {
        await client.query("begin");
        await wipeAssistantData(client);
        await seedDemoUserShell(client);
        await seedDemoAssistantData(client);
        await client.query("commit");
      } catch (err) {
        await client.query("rollback");
        throw err;
      } finally {
        client.release();
      }
    },

    async seedDemoDataIfEmpty() {
      const client = await pool.connect();
      try {
        await client.query("begin");
        await seedDemoUserShell(client);
        await seedDemoAssistantData(client);
        await seedKnowledgeIfEmpty(client);
        await client.query("commit");
      } catch (err) {
        await client.query("rollback");
        throw err;
      } finally {
        client.release();
      }
    },

    pool,
  };

  return repos;
}
