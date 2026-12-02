/**
 * MOCK API CLIENT (localStorage implementation).
 *
 * TEMPORARY Phase 1 fallback: simulates the REST API surface in the
 * browser (latency, validation, auth, ownership) so the UI runs with no
 * backend. Selected by ./client.ts only when NEXT_PUBLIC_API_URL is NOT
 * set. Phase 3+ can retire it once the real API is the default.
 */

import type {
  AccessibilityPreferences,
  ActivityEntry,
  AiJob,
  AiJobResult,
  AssistantModule,
  BoardItem,
  CommunicationBoard,
  ContactMessage,
  Feedback,
  Locale,
  Profile,
  Reminder,
  SavedPhrase,
  Session,
  TaskType,
  UploadedFile,
} from "@/lib/types";
import { simplify, summarize } from "@/lib/ai/local-text";
import { FILE_RULES } from "@/lib/utils/constants";
import {
  DEFAULT_PREFERENCES,
  digestPassword,
  loadState,
  newId,
  resetState,
  saveState,
  type MockState,
} from "./mock-db";
import { mockCms, mockKnowledge, resetKnowledgeMock } from "./knowledge-mock";
import { ApiFailure } from "./errors";
import type { CreateJobInput, JobStatusUpdate } from "./api-types";

export { ApiFailure };
export type { CreateJobInput, JobStatusUpdate };

const LATENCY_MIN = 250;
const LATENCY_MAX = 600;

function delay(overrideMs?: number): Promise<void> {
  const ms =
    overrideMs ?? LATENCY_MIN + Math.random() * (LATENCY_MAX - LATENCY_MIN);
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/* ------------------------------------------------------------------ */
/* Internal helpers                                                    */
/* ------------------------------------------------------------------ */

function read(): MockState {
  return loadState();
}

function write(state: MockState): void {
  saveState(state);
}

function requireSession(state: MockState): { userId: string; user: MockState["users"][number] } {
  if (!state.session) {
    throw new ApiFailure("unauthorized", "Your session has expired. Please sign in again.");
  }
  if (new Date(state.session.expiresAt).getTime() < Date.now()) {
    state.session = null;
    write(state);
    throw new ApiFailure("session_expired", "Your session has expired. Please sign in again.");
  }
  const user = state.users.find((u) => u.id === state.session!.userId);
  if (!user) {
    throw new ApiFailure("unauthorized", "Your account could not be found.");
  }
  return { userId: user.id, user };
}

/**
 * Ownership check — mirrors the backend rule that a user can never read
 * or mutate another user's records, even with a guessed id (IDOR guard).
 */
function owned<T extends { id: string; userId?: string }>(
  state: MockState,
  records: T[],
  id: string,
  label: string
): T {
  const { userId } = requireSession(state);
  const record = records.find((r) => r.id === id);
  if (!record || record.userId !== userId) {
    throw new ApiFailure("not_found", `${label} not found.`);
  }
  return record;
}

function logActivity(
  state: MockState,
  userId: string,
  module: AssistantModule | "general",
  action: string,
  detail: string
): void {
  state.activities.unshift({
    id: newId("act"),
    userId,
    module,
    action,
    detail,
    createdAt: new Date().toISOString(),
  });
  // Keep history bounded.
  if (state.activities.length > 500) {
    state.activities.length = 500;
  }
}

function toSession(state: MockState, userId: string): Session {
  const user = state.users.find((u) => u.id === userId)!;
  return {
    user: user.profile,
    accessToken: state.session!.token,
    expiresAt: state.session!.expiresAt,
  };
}

/* ------------------------------------------------------------------ */
/* Job result generators                                               */
/* ------------------------------------------------------------------ */

const MOCK_BANNER =
  "Demo output — mock data. The AI service connects in Phase 2.";

function visionResult(taskType: TaskType, originalName: string): AiJobResult {
  if (taskType === "ocr") {
    return {
      text: `${MOCK_BANNER}\n\nExtracted text from "${originalName}" would appear here. Expected layout: a heading line, three lines of body text and a footer with a reference number.`,
      meta: { blocks: 5, language: "en" },
      provider: "mock",
    };
  }
  if (taskType === "pdf-read") {
    return {
      text: `${MOCK_BANNER}\n\nPDF page text would appear here, ready to be read aloud. The document "${originalName}" was accepted and queued for reading.`,
      meta: { pages: "unknown" },
      provider: "mock",
    };
  }
  return {
    text: `${MOCK_BANNER}\n\nA descriptive summary of "${originalName}" would appear here: main subjects, layout, colours and any visible text, written for listeners who cannot see the image.`,
    provider: "mock",
  };
}

function transcriptionResult(originalName: string): AiJobResult {
  return {
    text: `${MOCK_BANNER}\n\n[00:00] Speaker 1: Welcome to the demonstration recording.\n[00:04] Speaker 1: This transcript of "${originalName}" would appear here with timestamps.\n[00:09] Speaker 2: Captions would follow along with the audio.`,
    meta: { durationSeconds: 12, speakers: 2, language: "en" },
    provider: "mock",
  };
}

function learningResult(
  taskType: TaskType,
  text: string,
  inputOptions: Record<string, unknown>
): AiJobResult {
  // Demo mode: pretend the model-backed provider produced output.
  if (inputOptions.mode === "mock") {
    const what = taskType === "simplify" ? "simplified" : "summarized";
    return {
      text: `${MOCK_BANNER}\n\nThis is what a ${what} version of your text would look like once the Phase 2 language model is connected. Select "Use local algorithms" for real output today.`,
      provider: "mock",
    };
  }
  if (taskType === "simplify") {
    const level = inputOptions.level === "basic" ? "basic" : "standard";
    const result = simplify(text, { level });
    return {
      text: result.output,
      meta: { ...result.stats, provider: result.provider, mode: level },
      provider: result.provider,
    };
  }
  const sentenceCount = Number(inputOptions.sentenceCount ?? 3);
  const result = summarize(text, { sentenceCount });
  return {
    text: result.output,
    meta: { ...result.stats, provider: result.provider },
    provider: result.provider,
  };
}

/* ------------------------------------------------------------------ */
/* Public API                                                          */
/* ------------------------------------------------------------------ */

const api = {
  /* ----------------------------- Auth ----------------------------- */
  auth: {
    async register(input: {
      displayName: string;
      email: string;
      password: string;
    }): Promise<Session> {
      await delay();
      const state = read();
      const email = input.email.trim().toLowerCase();
      if (state.users.some((u) => u.email.toLowerCase() === email)) {
        throw new ApiFailure("email_taken", "An account with this email already exists.", {
          email: "An account with this email already exists.",
        });
      }
      // Backend re-validates everything (frontend checks are UX only).
      if (input.password.length < 8 || !/[A-Za-z]/.test(input.password) || !/\d/.test(input.password)) {
        throw new ApiFailure("weak_password", "Password does not meet policy.", {
          password: "Password must be at least 8 characters and include a letter and a number.",
        });
      }

      const id = newId("usr");
      const now = new Date().toISOString();
      const profile: Profile = {
        id,
        email,
        displayName: input.displayName.trim(),
        preferredLocale: "en",
        role: "user",
        onboarded: false,
        createdAt: now,
        updatedAt: now,
      };
      state.users.push({
        id,
        email,
        passwordDigest: digestPassword(input.password),
        profile,
        preferences: { ...DEFAULT_PREFERENCES },
      });
      state.session = {
        token: newId("tok"),
        userId: id,
        expiresAt: new Date(Date.now() + 7 * 86_400_000).toISOString(),
      };
      // New accounts have no per-user records yet; other users' data is
      // left untouched. The first activity entry is appended below.
      logActivity(state, id, "general", "Account created", profile.email);
      write(state);
      return toSession(state, id);
    },

    async login(input: { email: string; password: string }): Promise<Session> {
      await delay();
      const state = read();
      const email = input.email.trim().toLowerCase();
      const user = state.users.find((u) => u.email.toLowerCase() === email);
      if (!user || user.passwordDigest !== digestPassword(input.password)) {
        throw new ApiFailure("invalid_credentials", "Incorrect email or password.", {
          password: "Incorrect email or password.",
        });
      }
      state.session = {
        token: newId("tok"),
        userId: user.id,
        expiresAt: new Date(Date.now() + 7 * 86_400_000).toISOString(),
      };
      logActivity(state, user.id, "general", "Signed in", "Demo session");
      write(state);
      return toSession(state, user.id);
    },

    async logout(): Promise<void> {
      await delay(0);
      const state = read();
      if (state.session) {
        const { userId } = requireSession(state);
        logActivity(state, userId, "general", "Signed out", "");
      }
      state.session = null;
      write(state);
    },

    /** Restore the current session on app load (null when signed out). */
    getSession(): Session | null {
      const state = read();
      if (!state.session) return null;
      if (new Date(state.session.expiresAt).getTime() < Date.now()) {
        state.session = null;
        write(state);
        return null;
      }
      const user = state.users.find((u) => u.id === state.session!.userId);
      if (!user) return null;
      return {
        user: user.profile,
        accessToken: state.session.token,
        expiresAt: state.session.expiresAt,
      };
    },

    async requestPasswordReset(email: string): Promise<{ message: string }> {
      await delay();
      const state = read();
      const exists = state.users.some(
        (u) => u.email.toLowerCase() === email.trim().toLowerCase()
      );
      // Same message either way — never leak which emails are registered.
      return {
        message: exists
          ? "If an account exists for that address, a reset link has been sent. (Demo: no email is actually sent in Phase 1.)"
          : "If an account exists for that address, a reset link has been sent. (Demo: no email is actually sent in Phase 1.)",
      };
    },
  },

  /* --------------------------- Profile ---------------------------- */
  profile: {
    async get(): Promise<Profile> {
      await delay();
      const state = read();
      return requireSession(state).user.profile;
    },

    async update(input: Partial<Pick<Profile, "displayName" | "preferredLocale" | "onboarded">>): Promise<Profile> {
      await delay();
      const state = read();
      const { user } = requireSession(state);
      if (input.displayName !== undefined) {
        const name = input.displayName.trim();
        if (!name) {
          throw new ApiFailure("validation", "Display name cannot be empty.", {
            displayName: "Display name is required.",
          });
        }
        if (name.length > 60) {
          throw new ApiFailure("validation", "Display name too long.", {
            displayName: "Display name must be 60 characters or fewer.",
          });
        }
        user.profile.displayName = name;
      }
      if (input.preferredLocale !== undefined) {
        user.profile.preferredLocale = input.preferredLocale;
      }
      if (input.onboarded !== undefined) {
        user.profile.onboarded = input.onboarded;
      }
      user.profile.updatedAt = new Date().toISOString();
      write(state);
      return user.profile;
    },
  },

  /* ------------------------ Preferences --------------------------- */
  preferences: {
    async get(): Promise<AccessibilityPreferences> {
      await delay();
      const state = read();
      return { ...requireSession(state).user.preferences };
    },

    async update(patch: Partial<AccessibilityPreferences>): Promise<AccessibilityPreferences> {
      await delay();
      const state = read();
      const { user } = requireSession(state);
      user.preferences = sanitizePreferences({ ...user.preferences, ...patch });
      write(state);
      return { ...user.preferences };
    },
  },

  /* ---------------------------- Files ----------------------------- */
  files: {
    /**
     * Validates (again — backend must never trust the client) and stores
     * file metadata. Actual bytes go to Supabase Storage in Phase 3.
     */
    async upload(file: File, kind: keyof typeof FILE_RULES): Promise<UploadedFile> {
      await delay();
      const state = read();
      const { userId } = requireSession(state);
      const rules = FILE_RULES[kind];

      if (file.size > rules.maxBytes) {
        throw new ApiFailure(
          "file_too_large",
          `"${file.name}" is larger than ${rules.maxLabel}.`,
          { file: `"${file.name}" is larger than ${rules.maxLabel}.` }
        );
      }
      const lower = file.name.toLowerCase();
      if (!rules.extensions.some((ext) => lower.endsWith(ext))) {
        throw new ApiFailure(
          "invalid_type",
          `"${file.name}" is not a supported ${rules.label.toLowerCase()} file.`,
          { file: `"${file.name}" is not a supported file type here.` }
        );
      }

      const record: UploadedFile & { userId: string } = {
        id: newId("file"),
        originalName: file.name,
        mimeType: file.type || "application/octet-stream",
        sizeBytes: file.size,
        processingStatus: "pending",
        createdAt: new Date().toISOString(),
        userId,
      };
      state.files.unshift(record);
      write(state);
      return stripUserId(record);
    },
  },

  /* ----------------------------- Jobs ----------------------------- */
  jobs: {
    /**
     * Creates an AI job and schedules its status transitions
     * (pending → processing → completed | failed), mirroring the
     * asynchronous job model of the Phase 2 API.
     */
    async create(input: CreateJobInput): Promise<AiJob> {
      await delay();
      const state = read();
      const { userId } = requireSession(state);

      if (input.fileId) {
        const file = state.files.find((f) => f.id === input.fileId && f.userId === userId);
        if (!file) throw new ApiFailure("not_found", "Uploaded file not found.");
      }
      if (input.module === "learning" && !input.sourceText?.trim()) {
        throw new ApiFailure("validation", "Text is required.", {
          text: "Text is required.",
        });
      }

      const job: AiJob & { userId: string } = {
        id: newId("job"),
        userId,
        fileId: input.fileId,
        module: input.module,
        taskType: input.taskType,
        status: "pending",
        inputOptions: input.inputOptions ?? {},
        result: null,
        errorCode: null,
        createdAt: new Date().toISOString(),
        completedAt: null,
      };
      state.jobs.unshift(job);

      const file = input.fileId
        ? state.files.find((f) => f.id === input.fileId)
        : undefined;
      const originalName = file?.originalName ?? "upload";
      const shouldFail = input.simulateFailure === true;
      const sourceText = input.sourceText ?? "";
      const options = input.inputOptions ?? {};

      logActivity(
        state,
        userId,
        input.module,
        activityLabelFor(input.taskType),
        file?.originalName ?? describeInput(input.taskType, options)
      );
      write(state);

      // Async lifecycle simulation.
      const jobId = job.id;
      setTimeout(() => {
        const s = read();
        const j = s.jobs.find((x) => x.id === jobId);
        if (j && j.status === "pending") {
          j.status = "processing";
          write(s);
        }
      }, 300);
      setTimeout(() => {
        const s = read();
        const j = s.jobs.find((x) => x.id === jobId);
        if (!j || (j.status !== "pending" && j.status !== "processing")) return;
        if (shouldFail) {
          j.status = "failed";
          j.errorCode = "provider_unavailable";
          j.completedAt = new Date().toISOString();
        } else {
          j.status = "completed";
          j.completedAt = new Date().toISOString();
          if (j.module === "learning") {
            j.result = learningResult(j.taskType, sourceText, options);
          } else if (j.module === "hearing") {
            j.result = transcriptionResult(originalName);
          } else {
            j.result = visionResult(j.taskType, originalName);
          }
          const f = s.files.find((x) => x.id === j.fileId);
          if (f) f.processingStatus = "completed";
        }
        write(s);
      }, 1400);

      return stripUserId(job);
    },

    /** Poll this until status is completed/failed/cancelled. */
    async get(id: string): Promise<AiJob> {
      await delay();
      const state = read();
      return stripUserId(owned(state, state.jobs, id, "Job"));
    },

    async list(limit = 20): Promise<AiJob[]> {
      await delay();
      const state = read();
      const { userId } = requireSession(state);
      return state.jobs
        .filter((j) => j.userId === userId)
        .slice(0, limit)
        .map(stripUserId);
    },

    async cancel(id: string): Promise<AiJob> {
      await delay();
      const state = read();
      const job = owned(state, state.jobs, id, "Job");
      if (job.status === "completed" || job.status === "failed" || job.status === "cancelled") {
        throw new ApiFailure("invalid_state", "This job has already finished.");
      }
      job.status = "cancelled";
      job.completedAt = new Date().toISOString();
      write(state);
      return stripUserId(job);
    },
  },

  /* -------------------------- Boards ------------------------------ */
  boards: {
    async list(): Promise<CommunicationBoard[]> {
      await delay();
      const state = read();
      const { userId } = requireSession(state);
      return state.boards
        .filter((b) => b.userId === userId)
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    },

    async create(input: { title: string; language: Locale }): Promise<CommunicationBoard> {
      await delay();
      const state = read();
      const { userId } = requireSession(state);
      const title = input.title.trim();
      if (!title) throw new ApiFailure("validation", "Title is required.", { title: "Board title is required." });
      if (title.length > 80) {
        throw new ApiFailure("validation", "Title too long.", { title: "Board title must be 80 characters or fewer." });
      }
      const board: CommunicationBoard & { userId: string } = {
        id: newId("brd"),
        userId,
        title,
        language: input.language,
        createdAt: new Date().toISOString(),
      };
      state.boards.push(board);
      logActivity(state, userId, "communication", "Board created", title);
      write(state);
      return board;
    },

    async update(id: string, input: Partial<Pick<CommunicationBoard, "title" | "language">>): Promise<CommunicationBoard> {
      await delay();
      const state = read();
      const board = owned(state, state.boards, id, "Board");
      if (input.title !== undefined) {
        const title = input.title.trim();
        if (!title) throw new ApiFailure("validation", "Title is required.", { title: "Board title is required." });
        board.title = title;
      }
      if (input.language !== undefined) board.language = input.language;
      write(state);
      return board;
    },

    async delete(id: string): Promise<void> {
      await delay();
      const state = read();
      const { userId } = requireSession(state);
      owned(state, state.boards, id, "Board");
      state.boards = state.boards.filter((b) => b.id !== id);
      state.boardItems = state.boardItems.filter((i) => i.boardId !== id);
      logActivity(state, userId, "communication", "Board deleted", id);
      write(state);
    },
  },

  boardItems: {
    async list(boardId: string): Promise<BoardItem[]> {
      await delay();
      const state = read();
      owned(state, state.boards, boardId, "Board");
      return state.boardItems
        .filter((i) => i.boardId === boardId)
        .sort((a, b) => a.position - b.position);
    },

    async create(
      boardId: string,
      input: { label: string; spokenText: string; symbol: string }
    ): Promise<BoardItem> {
      await delay();
      const state = read();
      const { userId } = requireSession(state);
      owned(state, state.boards, boardId, "Board");
      const label = input.label.trim();
      if (!label) throw new ApiFailure("validation", "Label is required.", { label: "Label is required." });
      const spokenText = input.spokenText.trim();
      if (!spokenText) throw new ApiFailure("validation", "Spoken text is required.", { spokenText: "Spoken text is required." });

      const position =
        state.boardItems.filter((i) => i.boardId === boardId).reduce((max, i) => Math.max(max, i.position), -1) + 1;
      const item: BoardItem = {
        id: newId("itm"),
        boardId,
        label,
        spokenText,
        symbol: input.symbol.trim() || "💬",
        position,
      };
      state.boardItems.push(item);
      logActivity(state, userId, "communication", "Board item added", label);
      write(state);
      return item;
    },

    async update(
      id: string,
      input: Partial<Pick<BoardItem, "label" | "spokenText" | "symbol">>
    ): Promise<BoardItem> {
      await delay();
      const state = read();
      requireSession(state);
      const item = state.boardItems.find((i) => i.id === id);
      if (!item) throw new ApiFailure("not_found", "Board item not found.");
      // Verify the parent board belongs to the caller.
      owned(state, state.boards, item.boardId, "Board");
      if (input.label !== undefined) item.label = input.label.trim();
      if (input.spokenText !== undefined) item.spokenText = input.spokenText.trim();
      if (input.symbol !== undefined) item.symbol = input.symbol.trim() || item.symbol;
      write(state);
      return item;
    },

    async delete(id: string): Promise<void> {
      await delay();
      const state = read();
      const { userId } = requireSession(state);
      const item = state.boardItems.find((i) => i.id === id);
      if (!item) throw new ApiFailure("not_found", "Board item not found.");
      owned(state, state.boards, item.boardId, "Board");
      state.boardItems = state.boardItems.filter((i) => i.id !== id);
      logActivity(state, userId, "communication", "Board item removed", item.label);
      write(state);
    },
  },

  /* -------------------------- Phrases ----------------------------- */
  phrases: {
    async list(): Promise<SavedPhrase[]> {
      await delay();
      const state = read();
      const { userId } = requireSession(state);
      return state.phrases
        .filter((p) => p.userId === userId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    },

    async create(input: { phrase: string; category: string }): Promise<SavedPhrase> {
      await delay();
      const state = read();
      const { userId } = requireSession(state);
      const phrase = input.phrase.trim();
      if (!phrase) throw new ApiFailure("validation", "Phrase is required.", { phrase: "Phrase is required." });
      const record: SavedPhrase & { userId: string } = {
        id: newId("phr"),
        userId,
        phrase,
        category: input.category.trim() || "General",
        createdAt: new Date().toISOString(),
      };
      state.phrases.unshift(record);
      logActivity(state, userId, "communication", "Phrase saved", phrase.slice(0, 60));
      write(state);
      const { userId: _u, ...rest } = record;
      return rest;
    },

    async delete(id: string): Promise<void> {
      await delay();
      const state = read();
      const { userId } = requireSession(state);
      const phrase = state.phrases.find((p) => p.id === id);
      if (!phrase || phrase.userId !== userId) {
        throw new ApiFailure("not_found", "Phrase not found.");
      }
      state.phrases = state.phrases.filter((p) => p.id !== id);
      write(state);
    },
  },

  /* ------------------------- Reminders ---------------------------- */
  reminders: {
    async list(): Promise<Reminder[]> {
      await delay();
      const state = read();
      const { userId } = requireSession(state);
      return state.reminders
        .filter((r) => r.userId === userId)
        .sort((a, b) => a.scheduledAt.localeCompare(b.scheduledAt));
    },

    async create(input: {
      title: string;
      description: string;
      scheduledAt: string;
      timezone: string;
    }): Promise<Reminder> {
      await delay();
      const state = read();
      const { userId } = requireSession(state);
      const title = input.title.trim();
      if (!title) throw new ApiFailure("validation", "Title is required.", { title: "Title is required." });
      if (title.length > 120) {
        throw new ApiFailure("validation", "Title too long.", { title: "Title must be 120 characters or fewer." });
      }
      if (!input.scheduledAt || Number.isNaN(new Date(input.scheduledAt).getTime())) {
        throw new ApiFailure("validation", "Invalid date.", { scheduledAt: "Choose a valid date and time." });
      }
      const record: Reminder & { userId: string } = {
        id: newId("rem"),
        userId,
        title,
        description: input.description.trim(),
        scheduledAt: new Date(input.scheduledAt).toISOString(),
        timezone: input.timezone || "UTC",
        isCompleted: false,
      };
      state.reminders.push(record);
      logActivity(state, userId, "daily-life", "Reminder created", title.slice(0, 60));
      write(state);
      const { userId: _u, ...rest } = record;
      return rest;
    },

    async update(
      id: string,
      input: Partial<Pick<Reminder, "title" | "description" | "scheduledAt" | "isCompleted">>
    ): Promise<Reminder> {
      await delay();
      const state = read();
      const reminder = owned(state, state.reminders, id, "Reminder");
      if (input.title !== undefined) {
        const title = input.title.trim();
        if (!title) throw new ApiFailure("validation", "Title is required.", { title: "Title is required." });
        reminder.title = title;
      }
      if (input.description !== undefined) reminder.description = input.description;
      if (input.scheduledAt !== undefined) {
        if (Number.isNaN(new Date(input.scheduledAt).getTime())) {
          throw new ApiFailure("validation", "Invalid date.", { scheduledAt: "Choose a valid date and time." });
        }
        reminder.scheduledAt = new Date(input.scheduledAt).toISOString();
      }
      if (input.isCompleted !== undefined) {
        reminder.isCompleted = input.isCompleted;
        if (input.isCompleted) {
          const { userId } = requireSession(state);
          logActivity(state, userId, "daily-life", "Reminder completed", reminder.title.slice(0, 60));
        }
      }
      write(state);
      const { userId: _u, ...rest } = reminder;
      return rest;
    },

    async delete(id: string): Promise<void> {
      await delay();
      const state = read();
      const { userId } = requireSession(state);
      owned(state, state.reminders, id, "Reminder");
      state.reminders = state.reminders.filter((r) => r.id !== id);
      logActivity(state, userId, "daily-life", "Reminder deleted", id);
      write(state);
    },
  },

  /* ------------------------- Activity ----------------------------- */
  activity: {
    async list(filter?: { module?: AssistantModule | "all" }): Promise<ActivityEntry[]> {
      await delay();
      const state = read();
      const { userId } = requireSession(state);
      const moduleFilter = filter?.module ?? "all";
      return state.activities
        .filter(
          (a) => a.userId === userId && (moduleFilter === "all" || a.module === moduleFilter)
        )
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    },

    async remove(id: string): Promise<void> {
      await delay();
      const state = read();
      const { userId } = requireSession(state);
      const entry = state.activities.find((a) => a.id === id);
      if (!entry || entry.userId !== userId) {
        throw new ApiFailure("not_found", "Activity entry not found.");
      }
      state.activities = state.activities.filter((a) => a.id !== id);
      write(state);
    },

    async clear(): Promise<void> {
      await delay();
      const state = read();
      const { userId } = requireSession(state);
      state.activities = state.activities.filter((a) => a.userId !== userId);
      write(state);
    },
  },

  /* -------------------------- Feedback ---------------------------- */
  feedback: {
    async create(input: {
      module: Feedback["module"];
      rating: number;
      comment: string;
    }): Promise<Feedback> {
      await delay();
      const state = read();
      const { userId } = requireSession(state);
      if (input.rating < 1 || input.rating > 5) {
        throw new ApiFailure("validation", "Rating must be between 1 and 5.", {
          rating: "Choose a rating from 1 to 5.",
        });
      }
      const record: Feedback & { userId: string } = {
        id: newId("fb"),
        userId,
        module: input.module,
        rating: Math.round(input.rating),
        comment: input.comment.trim(),
        createdAt: new Date().toISOString(),
      };
      state.feedback.push(record);
      logActivity(state, userId, input.module, "Feedback submitted", `${input.rating}/5`);
      write(state);
      const { userId: _u, ...rest } = record;
      return rest;
    },
  },

  /* -------------------------- Contact ----------------------------- */
  contact: {
    async submit(input: ContactMessage): Promise<{ id: string }> {
      await delay();
      const fields: Record<string, string> = {};
      if (!input.name.trim()) fields.name = "Name is required.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.email.trim())) {
        fields.email = "Enter a valid email address.";
      }
      if (!input.subject.trim()) fields.subject = "Subject is required.";
      if (input.message.trim().length < 20) {
        fields.message = "Message must be at least 20 characters long.";
      }
      if (Object.keys(fields).length > 0) {
        throw new ApiFailure("validation", "Please fix the highlighted fields.", fields);
      }
      const state = read();
      const id = newId("msg");
      state.contacts.push({
        id,
        name: input.name.trim(),
        email: input.email.trim(),
        subject: input.subject.trim(),
        message: input.message.trim(),
        createdAt: new Date().toISOString(),
      });
      write(state);
      return { id };
    },
  },

  /* ------------------------ Demo helpers -------------------------- */
  demo: {
    /** Restore seeded demo data (Settings → data controls). */
    resetAllData(): void {
      resetState();
      resetKnowledgeMock();
    },
  },

  knowledge: mockKnowledge,
  cms: mockCms,
};

/* ------------------------------------------------------------------ */
/* Utilities                                                           */
/* ------------------------------------------------------------------ */

function stripUserId<T extends { userId?: string }>(record: T): Omit<T, "userId"> {
  const { userId: _userId, ...rest } = record;
  return rest;
}

function sanitizePreferences(prefs: AccessibilityPreferences): AccessibilityPreferences {
  return {
    textScale: clampNumber(prefs.textScale, 0.85, 1.5, 1),
    contrastMode: prefs.contrastMode === "high" ? "high" : "normal",
    reducedMotion: Boolean(prefs.reducedMotion),
    captionsEnabled: Boolean(prefs.captionsEnabled),
    preferredLanguage: (["en", "hi", "kn", "es"] as Locale[]).includes(prefs.preferredLanguage)
      ? prefs.preferredLanguage
      : "en",
    outputMode: (["screen", "speech", "both"] as const).includes(prefs.outputMode)
      ? prefs.outputMode
      : "both",
    speechRate: clampNumber(prefs.speechRate, 0.5, 2, 1),
  };
}

function clampNumber(value: number, min: number, max: number, fallback: number): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function activityLabelFor(taskType: TaskType): string {
  switch (taskType) {
    case "image-description":
      return "Image described";
    case "ocr":
      return "Text extracted (OCR)";
    case "pdf-read":
      return "PDF read";
    case "transcription":
      return "Audio transcribed";
    case "simplify":
      return "Text simplified";
    case "summarize":
      return "Text summarized";
    default:
      return "Task run";
  }
}

function describeInput(taskType: TaskType, options: Record<string, unknown>): string {
  if (taskType === "summarize") return `${options.sentenceCount ?? 3}-sentence summary`;
  if (taskType === "simplify") return `${options.level ?? "standard"} simplification`;
  return "Submitted text";
}

export { sanitizePreferences };
export default api;
