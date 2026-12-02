/**
 * HTTP API CLIENT (Phase 2).
 *
 * Implements the exact same interface as ./mock-client.ts so no page,
 * form or context needs to change. Selected by ./client.ts when
 * NEXT_PUBLIC_API_URL is set (e.g. http://localhost:4000).
 *
 * Contract:
 *  - success → response `data` payload; failure → ApiFailure with the
 *    server's { error: { code, message, fields } } (same class the mock
 *    throws, so `instanceof ApiFailure` checks keep working).
 *  - session: the access token is kept in localStorage; getSession() is
 *    synchronous (local expiry check) like the mock. Server-side token
 *    verification happens on every protected request; a 401 clears the
 *    stored session and surfaces code "unauthorized".
 *  - never logs or throws raw response bodies/stack traces.
 */

import type {
  AccessibilityPreferences,
  ActivityEntry,
  AiJob,
  BoardItem,
  CommunicationBoard,
  ContactMessage,
  ContentFeedback,
  ContentReviewRecord,
  EducationalArticle,
  Feedback,
  GovernmentResource,
  KnowledgeCategory,
  Locale,
  Profile,
  PublicationStatus,
  Reminder,
  ResearchReference,
  SavedPhrase,
  Session,
  UploadedFile,
  AssistiveTechnology,
  AwarenessCampaign,
} from "@/lib/types";
import type { CmsOverview, TechnologyFilterQuery } from "./knowledge-mock";
import type { CreateJobInput } from "./api-types";
import { ApiFailure } from "./errors";
import type { FILE_RULES } from "@/lib/utils/constants";

const SESSION_KEY = "accessbridge:http-session";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");
const VERSION_BASE = `${API_BASE}/api/v1`;

/** Codes from401 responses that mean "your session is gone". */
const SESSION_GONE_CODES = new Set([
  "missing_token",
  "invalid_token",
  "token_revoked",
  "session_expired",
]);

interface StoredSession {
  user: Profile;
  accessToken: string;
  expiresAt: string;
}

function loadStoredSession(): StoredSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredSession;
    if (!parsed?.accessToken || !parsed?.user) return null;
    if (new Date(parsed.expiresAt).getTime() < Date.now()) {
      window.localStorage.removeItem(SESSION_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function saveStoredSession(session: StoredSession): void {
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

function clearStoredSession(): void {
  window.localStorage.removeItem(SESSION_KEY);
}

function authHeader(): Record<string, string> {
  const session = loadStoredSession();
  return session ? { Authorization: `Bearer ${session.accessToken}` } : {};
}

interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  query?: Record<string, string | number | undefined>;
  /** Skip the Authorization header (login/register/reset). */
  anonymous?: boolean;
  signal?: AbortSignal;
}

function buildUrl(path: string, query?: RequestOptions["query"]): string {
  // Relative API origins support same-origin reverse proxies in hosted previews.
  const url = new URL(`${VERSION_BASE}${path}`, typeof window === "undefined" ? "http://localhost" : window.location.origin);
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== "") url.searchParams.set(key, String(value));
    }
  }
  return url.toString();
}

/** Map server error codes onto the mock's vocabulary where it differs. */
function normalizeCode(status: number, code: string): string {
  if (status === 401 && SESSION_GONE_CODES.has(code)) return "unauthorized";
  if (code === "validation_error") return "validation";
  if (code === "unsupported_file_type") return "invalid_type";
  return code;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, query, anonymous, signal } = options;

  const headers: Record<string, string> = {};
  if (!anonymous) Object.assign(headers, authHeader());

  let payload: BodyInit | undefined;
  if (body instanceof FormData) {
    payload = body; // browser sets multipart boundary
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }

  let res: Response;
  try {
    res = await fetch(buildUrl(path, query), {
      method,
      headers,
      body: payload,
      signal,
    });
  } catch {
    throw new ApiFailure(
      "network",
      "Could not reach the server. Check your connection and try again."
    );
  }

  let parsed: unknown = null;
  try {
    parsed = await res.json();
  } catch {
    parsed = null;
  }

  if (!res.ok) {
    const errBody = (parsed as { error?: { code?: string; message?: string; fields?: Record<string, string> } } | null)?.error;
    const code = normalizeCode(res.status, errBody?.code ?? "unknown_error");
    const message =
      errBody?.message ??
      (res.status >= 500
        ? "The server ran into a problem. Please try again."
        : "The request could not be completed.");
    const fields = errBody?.fields;

    if (code === "unauthorized") clearStoredSession();

    // Mirror the mock's field hint for bad credentials so forms can
    // highlight the password input.
    if (code === "invalid_credentials" && !fields) {
      throw new ApiFailure(code, message, { password: message });
    }
    throw new ApiFailure(code, message, fields);
  }

  return (parsed as { data: T }).data;
}

function formDataWithFile(file: File, extra?: Record<string, string>): FormData {
  const form = new FormData();
  form.append("file", file, file.name);
  if (extra) {
    for (const [key, value] of Object.entries(extra)) form.append(key, value);
  }
  return form;
}

const api = {
  auth: {
    async register(input: {
      displayName: string;
      email: string;
      password: string;
    }): Promise<Session> {
      const session = await request<Session>("/auth/register", {
        method: "POST",
        body: input,
        anonymous: true,
      });
      saveStoredSession(session);
      return session;
    },

    async login(input: { email: string; password: string }): Promise<Session> {
      const session = await request<Session>("/auth/login", {
        method: "POST",
        body: input,
        anonymous: true,
      });
      saveStoredSession(session);
      return session;
    },

    async logout(): Promise<void> {
      try {
        await request<{ message: string }>("/auth/logout", { method: "POST" });
      } catch {
        // Best effort — the local session is cleared regardless.
      }
      clearStoredSession();
    },

    /** Synchronous local check (same contract as the mock). */
    getSession(): Session | null {
      return loadStoredSession();
    },

    async requestPasswordReset(email: string): Promise<{ message: string }> {
      return request<{ message: string }>("/auth/password-reset", {
        method: "POST",
        body: { email },
        anonymous: true,
      });
    },
  },

  profile: {
    async get(): Promise<Profile> {
      return request<Profile>("/users/me");
    },
    async update(
      input: Partial<Pick<Profile, "displayName" | "preferredLocale" | "onboarded">>
    ): Promise<Profile> {
      return request<Profile>("/users/me", { method: "PATCH", body: input });
    },
  },

  preferences: {
    async get(): Promise<AccessibilityPreferences> {
      return request<AccessibilityPreferences>("/users/me/preferences");
    },
    async update(patch: Partial<AccessibilityPreferences>): Promise<AccessibilityPreferences> {
      return request<AccessibilityPreferences>("/users/me/preferences", {
        method: "PATCH",
        body: patch,
      });
    },
  },

  files: {
    async upload(file: File, kind: keyof typeof FILE_RULES): Promise<UploadedFile> {
      // Type/size validation happens on the server (single source of
      // truth); errors come back as ApiFailure with field hints.
      const form = formDataWithFile(file);
      const path = kind === "audio" ? "/hearing/upload" : "/vision/upload";
      return request<UploadedFile>(path, { method: "POST", body: form });
    },
  },

  jobs: {
    async create(input: CreateJobInput): Promise<AiJob> {
      const { taskType, fileId, sourceText, inputOptions, simulateFailure } = input;
      const assistantModule = input.module;

      if (assistantModule === "learning") {
        const path = taskType === "summarize" ? "/learning/summarize" : "/learning/simplify";
        return request<AiJob>(path, {
          method: "POST",
          body: {
            sourceText,
            // The UI's mock-client vocabulary differs from the API schema.
            level: inputOptions?.level === "basic" ? "simple" : inputOptions?.level === "standard" ? "medium" : inputOptions?.level,
            sentenceCount: (inputOptions?.sentenceCount as number) ?? undefined,
            mode: (inputOptions?.mode as "local" | "mock") ?? "local",
            simulateFailure,
          },
        });
      }
      if (assistantModule === "hearing") {
        return request<AiJob>("/hearing/transcribe", {
          method: "POST",
          body: { fileId, simulateFailure },
        });
      }
      // vision (describe | ocr | pdf-read)
      const path =
        taskType === "ocr"
          ? "/vision/ocr"
          : taskType === "pdf-read"
            ? "/vision/read"
            : "/vision/describe";
      return request<AiJob>(path, {
        method: "POST",
        body: { fileId, simulateFailure },
      });
    },

    async get(id: string): Promise<AiJob> {
      return request<AiJob>(`/jobs/${encodeURIComponent(id)}`);
    },

    async list(limit = 20): Promise<AiJob[]> {
      return request<AiJob[]>("/jobs", { query: { limit } });
    },

    async cancel(id: string): Promise<AiJob> {
      return request<AiJob>(`/jobs/${encodeURIComponent(id)}/cancel`, { method: "POST" });
    },
  },

  boards: {
    async list(): Promise<CommunicationBoard[]> {
      return request<CommunicationBoard[]>("/communication/boards");
    },
    async create(input: { title: string; language: Locale }): Promise<CommunicationBoard> {
      return request<CommunicationBoard>("/communication/boards", {
        method: "POST",
        body: input,
      });
    },
    async update(
      id: string,
      input: Partial<Pick<CommunicationBoard, "title" | "language">>
    ): Promise<CommunicationBoard> {
      return request<CommunicationBoard>(`/communication/boards/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: input,
      });
    },
    async delete(id: string): Promise<void> {
      await request<{ message: string }>(`/communication/boards/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
    },
  },

  boardItems: {
    async list(boardId: string): Promise<BoardItem[]> {
      return request<BoardItem[]>(
        `/communication/boards/${encodeURIComponent(boardId)}/items`
      );
    },
    async create(
      boardId: string,
      input: { label: string; spokenText: string; symbol: string }
    ): Promise<BoardItem> {
      return request<BoardItem>(
        `/communication/boards/${encodeURIComponent(boardId)}/items`,
        { method: "POST", body: input }
      );
    },
    async update(
      id: string,
      input: Partial<Pick<BoardItem, "label" | "spokenText" | "symbol" | "position">>
    ): Promise<BoardItem> {
      return request<BoardItem>(`/communication/items/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: input,
      });
    },
    async delete(id: string): Promise<void> {
      await request<{ message: string }>(
        `/communication/items/${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );
    },
  },

  phrases: {
    async list(): Promise<SavedPhrase[]> {
      return request<SavedPhrase[]>("/communication/phrases");
    },
    async create(input: { phrase: string; category: string }): Promise<SavedPhrase> {
      return request<SavedPhrase>("/communication/phrases", { method: "POST", body: input });
    },
    async delete(id: string): Promise<void> {
      await request<{ message: string }>(
        `/communication/phrases/${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );
    },
  },

  reminders: {
    async list(): Promise<Reminder[]> {
      return request<Reminder[]>("/daily-life/reminders");
    },
    async create(input: {
      title: string;
      description?: string;
      scheduledAt: string;
      timezone?: string;
    }): Promise<Reminder> {
      return request<Reminder>("/daily-life/reminders", { method: "POST", body: input });
    },
    async update(
      id: string,
      input: Partial<
        Pick<Reminder, "title" | "description" | "scheduledAt" | "timezone" | "isCompleted">
      >
    ): Promise<Reminder> {
      return request<Reminder>(`/daily-life/reminders/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: input,
      });
    },
    async delete(id: string): Promise<void> {
      await request<{ message: string }>(`/daily-life/reminders/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
    },
  },

  activity: {
    async list(filter?: { module?: AssistantModuleOrAll }): Promise<ActivityEntry[]> {
      const moduleFilter =
        filter?.module && filter.module !== "all" ? filter.module : undefined;
      return request<ActivityEntry[]>("/activity", { query: { module: moduleFilter } });
    },
    async remove(id: string): Promise<void> {
      await request<{ message: string }>(`/activity/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
    },
    async clear(): Promise<void> {
      await request<{ message: string }>("/activity", { method: "DELETE" });
    },
  },

  feedback: {
    async create(input: {
      module: Feedback["module"];
      rating: number;
      comment?: string;
    }): Promise<Feedback> {
      return request<Feedback>("/feedback", { method: "POST", body: input });
    },
  },

  contact: {
    async submit(input: ContactMessage): Promise<{ id: string }> {
      return request<{ id: string }>("/contact", {
        method: "POST",
        body: {
          name: input.name,
          email: input.email,
          subject: input.subject,
          message: input.message,
        },
        anonymous: true,
      });
    },
  },

  demo: {
    /**
     * Reset server-side demo assistant data (dev builds only) and end
     * the local session so the app restarts at /login — mirrors the
     * mock's full-store reset. TEMPORARY helper until Phase 3.
     */
    async resetAllData(): Promise<void> {
      try {
        await request<{ message: string }>("/dev/reset-demo", { method: "POST" });
      } catch {
        // Endpoint absent (production build) — still clear the local session.
      }
      clearStoredSession();
    },
  },

  knowledge: {
    async listCategories(): Promise<KnowledgeCategory[]> {
      return request<KnowledgeCategory[]>("/knowledge/categories", { anonymous: true });
    },
    async listReferences(): Promise<ResearchReference[]> {
      return request<ResearchReference[]>("/knowledge/references", { anonymous: true });
    },
    async listTechnologies(filter: TechnologyFilterQuery = {}): Promise<AssistiveTechnology[]> {
      return request<AssistiveTechnology[]>("/knowledge/technologies", {
        anonymous: true,
        query: {
          q: filter.q,
          category: filter.category,
          techType: filter.techType,
          costTier: filter.costTier,
          featured: filter.featured ? "true" : undefined,
        },
      });
    },
    async getTechnology(slug: string): Promise<{
      technology: AssistiveTechnology;
      references: ResearchReference[];
      related: AssistiveTechnology[];
    }> {
      return request(`/knowledge/technologies/${encodeURIComponent(slug)}`, {
        anonymous: true,
      });
    },
    async listArticles(filter: {
      section?: EducationalArticle["section"];
      q?: string;
    } = {}): Promise<EducationalArticle[]> {
      return request<EducationalArticle[]>("/knowledge/articles", {
        anonymous: true,
        query: { section: filter.section, q: filter.q },
      });
    },
    async getArticle(slug: string): Promise<{
      article: EducationalArticle;
      references: ResearchReference[];
    }> {
      return request(`/knowledge/articles/${encodeURIComponent(slug)}`, {
        anonymous: true,
      });
    },
    async listResources(filter: {
      scope?: string;
      kind?: string;
      q?: string;
    } = {}): Promise<GovernmentResource[]> {
      return request<GovernmentResource[]>("/knowledge/resources", {
        anonymous: true,
        query: { scope: filter.scope, kind: filter.kind, q: filter.q },
      });
    },
    async listCampaigns(): Promise<AwarenessCampaign[]> {
      return request<AwarenessCampaign[]>("/knowledge/campaigns", { anonymous: true });
    },
    async submitFeedback(input: {
      entityType: ContentFeedback["entityType"];
      entitySlug?: string;
      feedbackCategory: ContentFeedback["feedbackCategory"];
      message: string;
    }): Promise<ContentFeedback> {
      return request<ContentFeedback>("/knowledge/feedback", {
        method: "POST",
        body: input,
        anonymous: true,
      });
    },
  },

  cms: {
    async overview(): Promise<CmsOverview> {
      return request<CmsOverview>("/admin/cms/overview");
    },
    async listTechnologies(): Promise<AssistiveTechnology[]> {
      return request<AssistiveTechnology[]>("/admin/cms/technologies");
    },
    async createTechnology(
      input: Omit<
        AssistiveTechnology,
        "id" | "publicationStatus" | "reviewedBy" | "createdAt" | "updatedAt"
      >
    ): Promise<AssistiveTechnology> {
      return request<AssistiveTechnology>("/admin/cms/technologies", {
        method: "POST",
        body: input,
      });
    },
    async updateTechnology(
      id: string,
      patch: Partial<Omit<AssistiveTechnology, "id" | "publicationStatus" | "createdAt" | "updatedAt">>
    ): Promise<AssistiveTechnology> {
      return request<AssistiveTechnology>(`/admin/cms/technologies/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: patch,
      });
    },
    async deleteTechnology(id: string): Promise<void> {
      await request<{ deleted: boolean }>(`/admin/cms/technologies/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
    },
    async listArticles(): Promise<EducationalArticle[]> {
      return request<EducationalArticle[]>("/admin/cms/articles");
    },
    async createArticle(
      input: Omit<
        EducationalArticle,
        "id" | "publicationStatus" | "reviewedBy" | "createdAt" | "updatedAt"
      >
    ): Promise<EducationalArticle> {
      return request<EducationalArticle>("/admin/cms/articles", {
        method: "POST",
        body: input,
      });
    },
    async updateArticle(
      id: string,
      patch: Partial<Omit<EducationalArticle, "id" | "publicationStatus" | "createdAt" | "updatedAt">>
    ): Promise<EducationalArticle> {
      return request<EducationalArticle>(`/admin/cms/articles/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: patch,
      });
    },
    async deleteArticle(id: string): Promise<void> {
      await request<{ deleted: boolean }>(`/admin/cms/articles/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
    },
    async listResources(): Promise<GovernmentResource[]> {
      return request<GovernmentResource[]>("/admin/cms/resources");
    },
    async createResource(
      input: Omit<
        GovernmentResource,
        "id" | "publicationStatus" | "reviewedBy" | "createdAt" | "updatedAt"
      >
    ): Promise<GovernmentResource> {
      return request<GovernmentResource>("/admin/cms/resources", {
        method: "POST",
        body: input,
      });
    },
    async updateResource(
      id: string,
      patch: Partial<Omit<GovernmentResource, "id" | "publicationStatus" | "createdAt" | "updatedAt">>
    ): Promise<GovernmentResource> {
      return request<GovernmentResource>(`/admin/cms/resources/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: patch,
      });
    },
    async deleteResource(id: string): Promise<void> {
      await request<{ deleted: boolean }>(`/admin/cms/resources/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
    },
    async listCampaigns(): Promise<AwarenessCampaign[]> {
      return request<AwarenessCampaign[]>("/admin/cms/campaigns");
    },
    async createCampaign(
      input: Omit<
        AwarenessCampaign,
        "id" | "publicationStatus" | "reviewedBy" | "createdAt" | "updatedAt"
      >
    ): Promise<AwarenessCampaign> {
      return request<AwarenessCampaign>("/admin/cms/campaigns", {
        method: "POST",
        body: input,
      });
    },
    async updateCampaign(
      id: string,
      patch: Partial<Omit<AwarenessCampaign, "id" | "publicationStatus" | "createdAt" | "updatedAt">>
    ): Promise<AwarenessCampaign> {
      return request<AwarenessCampaign>(`/admin/cms/campaigns/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: patch,
      });
    },
    async deleteCampaign(id: string): Promise<void> {
      await request<{ deleted: boolean }>(`/admin/cms/campaigns/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
    },
    async listReferences(): Promise<ResearchReference[]> {
      return request<ResearchReference[]>("/admin/cms/references");
    },
    async upsertReference(
      input: Omit<ResearchReference, "id"> & { id?: string }
    ): Promise<ResearchReference> {
      return request<ResearchReference>("/admin/cms/references", {
        method: "POST",
        body: input,
      });
    },
    async listReviews(filter: {
      entityType?: ContentReviewRecord["entityType"];
      entityId?: string;
    } = {}): Promise<ContentReviewRecord[]> {
      return request<ContentReviewRecord[]>("/admin/cms/reviews", {
        query: { entityType: filter.entityType, entityId: filter.entityId },
      });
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
      return request("/admin/cms/workflow/transition", {
        method: "POST",
        body: input,
      });
    },
    async listFeedback(): Promise<ContentFeedback[]> {
      return request<ContentFeedback[]>("/admin/cms/feedback");
    },
    async moderateFeedback(
      id: string,
      patch: { moderationStatus: ContentFeedback["moderationStatus"]; moderatorNote?: string }
    ): Promise<ContentFeedback> {
      return request<ContentFeedback>(`/admin/cms/feedback/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: patch,
      });
    },
    async uploadMedia(file: File): Promise<UploadedFile> {
      const form = new FormData();
      form.append("file", file);
      return request<UploadedFile>("/admin/cms/media", {
        method: "POST",
        body: form,
      });
    },
  },
};

type AssistantModuleOrAll = ActivityEntry["module"] | "all";

export default api;
