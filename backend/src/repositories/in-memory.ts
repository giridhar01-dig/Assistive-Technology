/**
 * TEMPORARY in-memory persistence adapters.
 *
 * ⚠️ PHASE 3 REPLACES THIS FILE with PostgreSQL/Supabase repositories
 * implementing the same interfaces. Data lives only in process memory
 * and is lost on restart. Demo data (one board, phrases, reminders,
 * activities) is seeded on boot to mirror the Phase 1 mock store so
 * existing UI flows stay populated.
 */

import type {
  AccessibilityPreferences,
  ActivityEntry,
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
  Reminder,
  ResearchReference,
  SavedPhrase,
  UploadedFile,
  UserRecord,
} from "../types";
import type {
  ActivityRepository,
  BoardItemRepository,
  BoardRepository,
  ContactRepository,
  FeedbackRepository,
  FileRepository,
  JobRepository,
  KnowledgeRepository,
  PhraseRepository,
  ReminderRepository,
  Repositories,
  TokenDenylist,
  UserRepository,
} from "./interfaces";
import {
  SEED_CAMPAIGNS,
  SEED_CATEGORIES,
  SEED_ARTICLES,
  SEED_REFERENCES,
  SEED_RESOURCES,
  SEED_TECHNOLOGIES,
} from "../data/knowledge-seed";

/** Demo credentials mirrored from Phase 1 (development only). */
export const DEMO_EMAIL = "demo@accessbridge.ai";
export const DEMO_PASSWORD = "Demo1234!";

function now(): string {
  return new Date().toISOString();
}

function sortNewestFirst<T extends { createdAt: string }>(items: T[]): T[] {
  return [...items].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

/** Simple per-user id generator so ids stay unique across users. */
let idCounter = 0;
function nextId(prefix: string): string {
  idCounter += 1;
  return `${prefix}_${Date.now().toString(36)}${idCounter.toString(36)}`;
}

function notFound(entity: string): Error {
  const err = new Error(`${entity} not found`) as Error & { status: number };
  err.status = 404;
  return err;
}

export function createInMemoryRepositories(): Repositories {
  const users = new Map<string, UserRecord>();
  const files = new Map<string, UploadedFile>();
  const jobs = new Map<string, AiJob>();
  const boards = new Map<string, CommunicationBoard>();
  const boardItems = new Map<string, BoardItem>();
  const phrases = new Map<string, SavedPhrase>();
  const reminders = new Map<string, Reminder>();
  const feedback = new Map<string, Feedback>();
  const activities = new Map<string, ActivityEntry>();
  const contacts = new Map<string, ContactMessage>();
  const revokedTokens = new Map<string, number>();

  const userRepo: UserRepository = {
    async create(record) {
      users.set(record.id, record);
      return record;
    },
    async findByEmail(email) {
      const needle = email.toLowerCase();
      for (const record of users.values()) {
        if (record.profile.email.toLowerCase() === needle) return record;
      }
      return null;
    },
    async findById(id) {
      return users.get(id) ?? null;
    },
    async updateProfile(id, patch) {
      const record = users.get(id);
      if (!record) throw notFound("User");
      record.profile = { ...record.profile, ...patch, updatedAt: now() };
      return record;
    },
    async updatePreferences(id, patch) {
      const record = users.get(id);
      if (!record) throw notFound("User");
      record.preferences = { ...record.preferences, ...patch };
      return record;
    },
    async updatePasswordHash(id, hash) {
      const record = users.get(id);
      if (!record) throw notFound("User");
      record.passwordHash = hash;
    },
    async count() {
      return users.size;
    },
  };

  const fileRepo: FileRepository = {
    async create(file) {
      files.set(file.id, file);
      return file;
    },
    async findById(id) {
      return files.get(id) ?? null;
    },
    async listByUser(userId) {
      return sortNewestFirst(
        [...files.values()].filter((f) => f.userId === userId)
      );
    },
    async updateStatus(id, status) {
      const file = files.get(id);
      if (!file) throw notFound("File");
      file.processingStatus = status;
      return file;
    },
  };

  const jobRepo: JobRepository = {
    async create(job) {
      jobs.set(job.id, job);
      return job;
    },
    async findById(id) {
      return jobs.get(id) ?? null;
    },
    async listByUser(userId, opts = {}) {
      let list = [...jobs.values()].filter((j) => j.userId === userId);
      if (opts.module) list = list.filter((j) => j.module === opts.module);
      list.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
      return opts.limit ? list.slice(0, opts.limit) : list;
    },
    async update(id, patch) {
      const job = jobs.get(id);
      if (!job) throw notFound("AI job");
      Object.assign(job, patch);
      return job;
    },
  };

  const boardRepo: BoardRepository = {
    async create(board) {
      boards.set(board.id, board);
      return board;
    },
    async findById(id) {
      return boards.get(id) ?? null;
    },
    async listByUser(userId) {
      return sortNewestFirst(
        [...boards.values()].filter((b) => b.userId === userId)
      );
    },
    async update(id, patch) {
      const board = boards.get(id);
      if (!board) throw notFound("Board");
      Object.assign(board, patch);
      return board;
    },
    async delete(id) {
      boards.delete(id);
      for (const [itemId, item] of boardItems) {
        if (item.boardId === id) boardItems.delete(itemId);
      }
    },
  };

  const boardItemRepo: BoardItemRepository = {
    async create(item) {
      boardItems.set(item.id, item);
      return item;
    },
    async findById(id) {
      return boardItems.get(id) ?? null;
    },
    async listByBoard(boardId) {
      return [...boardItems.values()]
        .filter((i) => i.boardId === boardId)
        .sort((a, b) => a.position - b.position);
    },
    async update(id, patch) {
      const item = boardItems.get(id);
      if (!item) throw notFound("Board item");
      Object.assign(item, patch);
      return item;
    },
    async delete(id) {
      boardItems.delete(id);
    },
    async maxPosition(boardId) {
      const items = [...boardItems.values()].filter((i) => i.boardId === boardId);
      return items.reduce((max, i) => Math.max(max, i.position), 0);
    },
  };

  const phraseRepo: PhraseRepository = {
    async create(phrase) {
      phrases.set(phrase.id, phrase);
      return phrase;
    },
    async findById(id) {
      return phrases.get(id) ?? null;
    },
    async listByUser(userId) {
      return sortNewestFirst(
        [...phrases.values()].filter((p) => p.userId === userId)
      );
    },
    async delete(id) {
      phrases.delete(id);
    },
  };

  const reminderRepo: ReminderRepository = {
    async create(reminder) {
      reminders.set(reminder.id, reminder);
      return reminder;
    },
    async findById(id) {
      return reminders.get(id) ?? null;
    },
    async listByUser(userId) {
      const list = [...reminders.values()].filter((r) => r.userId === userId);
      return list.sort((a, b) => (a.scheduledAt < b.scheduledAt ? -1 : 1));
    },
    async update(id, patch) {
      const reminder = reminders.get(id);
      if (!reminder) throw notFound("Reminder");
      Object.assign(reminder, patch);
      return reminder;
    },
    async delete(id) {
      reminders.delete(id);
    },
  };

  const feedbackRepo: FeedbackRepository = {
    async create(entry) {
      feedback.set(entry.id, entry);
      return entry;
    },
    async listByUser(userId) {
      return sortNewestFirst(
        [...feedback.values()].filter((f) => f.userId === userId)
      );
    },
  };

  const activityRepo: ActivityRepository = {
    async create(entry) {
      activities.set(entry.id, entry);
      return entry;
    },
    async listByUser(userId, opts = {}) {
      let list = [...activities.values()].filter((a) => a.userId === userId);
      if (opts.module) list = list.filter((a) => a.module === opts.module);
      list.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
      return opts.limit ? list.slice(0, opts.limit) : list;
    },
    async delete(id) {
      activities.delete(id);
    },
    async deleteByUser(userId) {
      for (const [id, entry] of activities) {
        if (entry.userId === userId) activities.delete(id);
      }
    },
  };

  const contactRepo: ContactRepository = {
    async create(message) {
      contacts.set(message.id, message);
      return message;
    },
  };

  const tokens: TokenDenylist = {
    async add(jti, expiresAtMs) {
      // Opportunistic cleanup of expired entries.
      const nowMs = Date.now();
      for (const [key, exp] of revokedTokens) {
        if (exp < nowMs) revokedTokens.delete(key);
      }
      revokedTokens.set(jti, expiresAtMs);
    },
    async has(jti) {
      return revokedTokens.has(jti);
    },
  };

  async function seedDemoDataIfEmpty(): Promise<void> {
    // Demo data is seeded eagerly when the store is created.
    void 0;
  }

  async function resetDemoData(): Promise<void> {
    files.clear();
    jobs.clear();
    boards.clear();
    boardItems.clear();
    phrases.clear();
    reminders.clear();
    feedback.clear();
    activities.clear();
    contacts.clear();
    contentReviews.clear();
    contentFeedback.clear();
    revokedTokens.clear();
    // Users are intentionally kept — only assistant data is reset.
    seedDemoData();
    seedKnowledgeStore();
  }

  const knowledgeCategories = new Map<string, KnowledgeCategory>();
  const researchRefs = new Map<string, ResearchReference>();
  const technologies = new Map<string, AssistiveTechnology>();
  const articles = new Map<string, EducationalArticle>();
  const govResources = new Map<string, GovernmentResource>();
  const campaigns = new Map<string, AwarenessCampaign>();
  const contentReviews = new Map<string, ContentReviewRecord>();
  const contentFeedback = new Map<string, ContentFeedback>();

  function seedKnowledgeStore(): void {
    knowledgeCategories.clear();
    researchRefs.clear();
    technologies.clear();
    articles.clear();
    govResources.clear();
    campaigns.clear();
    for (const c of SEED_CATEGORIES) knowledgeCategories.set(c.id, structuredClone(c));
    for (const r of SEED_REFERENCES) researchRefs.set(r.id, structuredClone(r));
    for (const t of SEED_TECHNOLOGIES) technologies.set(t.id, structuredClone(t));
    for (const a of SEED_ARTICLES) articles.set(a.id, structuredClone(a));
    for (const g of SEED_RESOURCES) govResources.set(g.id, structuredClone(g));
    for (const cmp of SEED_CAMPAIGNS) campaigns.set(cmp.id, structuredClone(cmp));
  }
  seedKnowledgeStore();

  const knowledgeRepo: KnowledgeRepository = {
    async listCategories() {
      return [...knowledgeCategories.values()]
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((c) => structuredClone(c));
    },
    async listReferences() {
      return [...researchRefs.values()].map((r) => structuredClone(r));
    },
    async getReferenceById(id) {
      const ref = researchRefs.get(id);
      return ref ? structuredClone(ref) : null;
    },
    async upsertReference(ref) {
      const copy = structuredClone(ref);
      researchRefs.set(copy.id, copy);
      return structuredClone(copy);
    },

    async listTechnologies(opts) {
      const list = [...technologies.values()].filter(
        (t) => opts?.includeAllStatuses || t.publicationStatus === "published"
      );
      return list
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((t) => structuredClone(t));
    },
    async findTechnologyBySlug(slug, includeAllStatuses) {
      const found = [...technologies.values()].find(
        (t) =>
          t.slug === slug &&
          (includeAllStatuses || t.publicationStatus === "published")
      );
      return found ? structuredClone(found) : null;
    },
    async findTechnologyById(id) {
      const found = technologies.get(id);
      return found ? structuredClone(found) : null;
    },
    async saveTechnology(tech) {
      const copy = structuredClone(tech);
      technologies.set(copy.id, copy);
      return structuredClone(copy);
    },
    async deleteTechnology(id) {
      if (!technologies.has(id)) throw notFound("Technology");
      technologies.delete(id);
    },

    async listArticles(opts) {
      const list = [...articles.values()].filter(
        (a) =>
          (!opts?.section || a.section === opts.section) &&
          (opts?.includeAllStatuses || a.publicationStatus === "published")
      );
      return sortNewestFirst(list).map((a) => structuredClone(a));
    },
    async findArticleBySlug(slug, includeAllStatuses) {
      const found = [...articles.values()].find(
        (a) =>
          a.slug === slug &&
          (includeAllStatuses || a.publicationStatus === "published")
      );
      return found ? structuredClone(found) : null;
    },
    async findArticleById(id) {
      const found = articles.get(id);
      return found ? structuredClone(found) : null;
    },
    async saveArticle(article) {
      const copy = structuredClone(article);
      articles.set(copy.id, copy);
      return structuredClone(copy);
    },
    async deleteArticle(id) {
      if (!articles.has(id)) throw notFound("Article");
      articles.delete(id);
    },

    async listResources(opts) {
      const list = [...govResources.values()].filter(
        (r) => opts?.includeAllStatuses || r.publicationStatus === "published"
      );
      return list.map((r) => structuredClone(r));
    },
    async findResourceBySlug(slug, includeAllStatuses) {
      const found = [...govResources.values()].find(
        (r) =>
          r.slug === slug &&
          (includeAllStatuses || r.publicationStatus === "published")
      );
      return found ? structuredClone(found) : null;
    },
    async findResourceById(id) {
      const found = govResources.get(id);
      return found ? structuredClone(found) : null;
    },
    async saveResource(resource) {
      const copy = structuredClone(resource);
      govResources.set(copy.id, copy);
      return structuredClone(copy);
    },
    async deleteResource(id) {
      if (!govResources.has(id)) throw notFound("Resource");
      govResources.delete(id);
    },

    async listCampaigns(opts) {
      const list = [...campaigns.values()].filter(
        (c) => opts?.includeAllStatuses || c.publicationStatus === "published"
      );
      return list.map((c) => structuredClone(c));
    },
    async findCampaignById(id) {
      const found = campaigns.get(id);
      return found ? structuredClone(found) : null;
    },
    async saveCampaign(campaign) {
      const copy = structuredClone(campaign);
      campaigns.set(copy.id, copy);
      return structuredClone(copy);
    },
    async deleteCampaign(id) {
      if (!campaigns.has(id)) throw notFound("Campaign");
      campaigns.delete(id);
    },

    async listReviews(opts) {
      const list = [...contentReviews.values()].filter(
        (r) =>
          (!opts?.entityType || r.entityType === opts.entityType) &&
          (!opts?.entityId || r.entityId === opts.entityId)
      );
      return sortNewestFirst(list).map((r) => structuredClone(r));
    },
    async createReview(record) {
      const copy = structuredClone(record);
      contentReviews.set(copy.id, copy);
      return structuredClone(copy);
    },

    async listContentFeedback() {
      return sortNewestFirst([...contentFeedback.values()]).map((f) =>
        structuredClone(f)
      );
    },
    async findContentFeedbackById(id) {
      const found = contentFeedback.get(id);
      return found ? structuredClone(found) : null;
    },
    async createContentFeedback(entry) {
      const copy = structuredClone(entry);
      contentFeedback.set(copy.id, copy);
      return structuredClone(copy);
    },
    async updateContentFeedback(id, patch) {
      const existing = contentFeedback.get(id);
      if (!existing) throw notFound("Content feedback");
      const updated: ContentFeedback = {
        ...existing,
        moderationStatus: patch.moderationStatus,
        moderatorNote: patch.moderatorNote ?? existing.moderatorNote,
      };
      contentFeedback.set(id, updated);
      return structuredClone(updated);
    },
  };

  const repos: Repositories = {
    users: userRepo,
    files: fileRepo,
    jobs: jobRepo,
    boards: boardRepo,
    boardItems: boardItemRepo,
    phrases: phraseRepo,
    reminders: reminderRepo,
    feedback: feedbackRepo,
    activity: activityRepo,
    contact: contactRepo,
    knowledge: knowledgeRepo,
    tokens,
    resetDemoData,
    seedDemoDataIfEmpty,
  };

  /**
   * Seed the demo user + assistant data so the HTTP API mirrors the
   * Phase 1 mock store. The demo password hash is injected at runtime
   * by the auth service (see ensureDemoUser) — here we only create the
   * record shell if it does not exist yet; auth service fills the hash.
   */
  function seedDemoData(): void {
    const t = Date.now();
    const iso = (offsetMs: number) => new Date(t + offsetMs).toISOString();

    // Demo user shell — password hash is set by ensureDemoUser().
    if (![...users.values()].some((u) => u.profile.email === DEMO_EMAIL)) {
      const profile: Profile = {
        id: nextId("usr"),
        email: DEMO_EMAIL,
        displayName: "Demo User",
        preferredLocale: "en",
        role: "admin",
        onboarded: true,
        createdAt: iso(0),
        updatedAt: iso(0),
      };
      const preferences: AccessibilityPreferences = {
        textScale: 1.1,
        contrastMode: "normal",
        reducedMotion: false,
        captionsEnabled: true,
        preferredLanguage: "en",
        outputMode: "both",
        speechRate: 1,
      };
      users.set(profile.id, {
        id: profile.id,
        email: DEMO_EMAIL,
        profile,
        preferences,
      });
    }
    const demoUser = [...users.values()].find(
      (u) => u.profile.email === DEMO_EMAIL
    )!;
    const demoId = demoUser.id;

    const board: CommunicationBoard = {
      id: nextId("brd"),
      userId: demoId,
      title: "My everyday board",
      language: "en",
      createdAt: iso(0),
    };
    boards.set(board.id, board);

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
    items.forEach(([label, spokenText, symbol], index) => {
      const item: BoardItem = {
        id: nextId("itm"),
        boardId: board.id,
        userId: demoId,
        label,
        spokenText,
        symbol,
        position: index + 1,
      };
      boardItems.set(item.id, item);
    });

    const phraseSeeds: Array<[string, string]> = [
      ["Please repeat that slowly", "clear"],
      ["I understand", "clear"],
      ["Thank you", "social"],
    ];
    phraseSeeds.forEach(([phrase, category], index) => {
      const entry: SavedPhrase = {
        id: nextId("phr"),
        userId: demoId,
        phrase,
        category,
        createdAt: iso(index * 1000),
      };
      phrases.set(entry.id, entry);
    });

    const reminderSeeds: Array<[string, string, number, boolean]> = [
      ["Take medicines", "Daily reminder after breakfast", -30 * 60 * 1000, true],
      ["Call family", "Evening check-in call", 30 * 60 * 1000, false],
      ["Drink water", "Keep hydrated through the day", 90 * 60 * 1000, false],
    ];
    reminderSeeds.forEach(([title, description, offsetMs, done]) => {
      const entry: Reminder = {
        id: nextId("rem"),
        userId: demoId,
        title,
        description,
        scheduledAt: iso(offsetMs),
        timezone: "Asia/Kolkata",
        isCompleted: done,
      };
      reminders.set(entry.id, entry);
    });

    const activitySeeds: Array<[string, string, string, number]> = [
      ["general", "Signed in", "Demo session started", -2 * 60 * 60 * 1000],
      ["vision", "Image described", "vision-demo-01.png", -60 * 60 * 1000],
      ["vision", "Image described", "receipt.jpg", -45 * 60 * 1000],
      ["communication", "Board used", "My everyday board · Water", -20 * 60 * 1000],
      ["communication", "Phrase spoken", "Please repeat that slowly", -10 * 60 * 1000],
    ];
    activitySeeds.forEach(([module, action, detail, offsetMs], index) => {
      const entry: ActivityEntry = {
        id: nextId("act"),
        userId: demoId,
        module: module as ActivityEntry["module"],
        action,
        detail,
        createdAt: iso(offsetMs + index),
      };
      activities.set(entry.id, entry);
    });
  }

  seedDemoData();

  return repos;
}
