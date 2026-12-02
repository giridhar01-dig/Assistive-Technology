/**
 * MOCK PERSISTENCE LAYER — Phase 1 only.
 *
 * Simulates a server-side database using browser localStorage so the
 * frontend is fully functional before the PostgreSQL/Supabase integration
 * (Phase 3). Every record is scoped to a user id; the API layer enforces
 * ownership checks the same way the real backend will.
 *
 * Phase 3 will replace this module with HTTP calls — no page components
 * import this file directly; they go through `@/lib/api/client`.
 */

import type {
  AccessibilityPreferences,
  ActivityEntry,
  AiJob,
  BoardItem,
  CommunicationBoard,
  Feedback,
  Profile,
  Reminder,
  SavedPhrase,
  UploadedFile,
} from "@/lib/types";

const STORAGE_KEY = "accessbridge:mock:v1";

export interface MockUser {
  id: string;
  email: string;
  /**
   * Demo-only digest (djb2). NOT cryptographic. Real password hashing is
   * handled by Supabase Auth in Phase 2 — never implement it yourself.
   */
  passwordDigest: string;
  profile: Profile;
  preferences: AccessibilityPreferences;
}

export interface MockSession {
  token: string;
  userId: string;
  expiresAt: string;
}

export interface MockState {
  version: 1;
  users: MockUser[];
  session: MockSession | null;
  files: (UploadedFile & { userId: string })[];
  jobs: (AiJob & { userId: string })[];
  boards: (CommunicationBoard & { userId: string })[];
  boardItems: BoardItem[];
  phrases: (SavedPhrase & { userId: string })[];
  reminders: (Reminder & { userId: string })[];
  activities: (ActivityEntry & { userId: string })[];
  feedback: (Feedback & { userId: string })[];
  contacts: { id: string; name: string; email: string; subject: string; message: string; createdAt: string }[];
}

export const DEFAULT_PREFERENCES: AccessibilityPreferences = {
  textScale: 1,
  contrastMode: "normal",
  reducedMotion: false,
  captionsEnabled: true,
  preferredLanguage: "en",
  outputMode: "both",
  speechRate: 1,
};

export function digestPassword(password: string): string {
  // Demo-only non-cryptographic hash. See MockUser.passwordDigest note.
  let hash = 5381;
  for (let i = 0; i < password.length; i += 1) {
    hash = ((hash << 5) + hash + password.charCodeAt(i)) >>> 0;
  }
  return `djb2:${hash.toString(36)}`;
}

export function newId(prefix: string): string {
  const random =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID().slice(0, 12)
      : Math.random().toString(36).slice(2, 14);
  return `${prefix}_${random}`;
}

function isoOffset(minutes: number): string {
  return new Date(Date.now() + minutes * 60_000).toISOString();
}

/** Seeded demo account with sample content so reviewers see real states. */
function seedState(): MockState {
  const userId = "usr_demo";
  const now = Date.now();
  const createdAt = new Date(now - 7 * 86_400_000).toISOString();

  const profile: Profile = {
    id: userId,
    email: "demo@accessbridge.ai",
    displayName: "Demo User",
    preferredLocale: "en",
    role: "admin",
    onboarded: true,
    createdAt,
    updatedAt: createdAt,
  };

  const boardId = "brd_demo";
  const boardItems: BoardItem[] = [
    { id: "itm_1", boardId, label: "Hello", spokenText: "Hello, how are you?", symbol: "👋", position: 0 },
    { id: "itm_2", boardId, label: "Thank you", spokenText: "Thank you very much.", symbol: "🙏", position: 1 },
    { id: "itm_3", boardId, label: "Help", spokenText: "I need some help, please.", symbol: "🆘", position: 2 },
    { id: "itm_4", boardId, label: "Water", spokenText: "I would like some water.", symbol: "💧", position: 3 },
    { id: "itm_5", boardId, label: "Food", spokenText: "I am hungry. It is time to eat.", symbol: "🍽️", position: 4 },
    { id: "itm_6", boardId, label: "Pain", spokenText: "I am in pain.", symbol: "🤕", position: 5 },
    { id: "itm_7", boardId, label: "Yes", spokenText: "Yes.", symbol: "✅", position: 6 },
    { id: "itm_8", boardId, label: "No", spokenText: "No, thank you.", symbol: "❌", position: 7 },
  ];

  return {
    version: 1,
    users: [
      {
        id: userId,
        email: profile.email,
        passwordDigest: digestPassword("Demo1234!"),
        profile,
        preferences: { ...DEFAULT_PREFERENCES },
      },
    ],
    session: null,
    files: [],
    jobs: [
      {
        id: "job_seed1",
        userId,
        module: "vision",
        taskType: "image-description",
        status: "completed",
        inputOptions: { originalName: "boarding-pass.png", mimeType: "image/png" },
        result: {
          text:
            "Demo output (mock data — the AI service connects in Phase 2). A square boarding pass image with a large QR code on the right, airline logo top-left, and three lines of passenger details.",
          provider: "mock",
        },
        errorCode: null,
        createdAt: isoOffset(-1440),
        completedAt: isoOffset(-1439),
      },
      {
        id: "job_seed2",
        userId,
        module: "learning",
        taskType: "summarize",
        status: "completed",
        inputOptions: { sentenceCount: 3 },
        result: {
          text:
            "Demo output from the local summarizer (real extractive algorithm, Phase 1). AccessBridge AI helps people with visual, hearing, speech, mobility and cognitive disabilities access digital information. The platform combines six assistive modules behind one login.",
          provider: "local-extractive-v1",
        },
        errorCode: null,
        createdAt: isoOffset(-720),
        completedAt: isoOffset(-719),
      },
    ],
    boards: [
      {
        id: boardId,
        userId,
        title: "My Everyday Board",
        language: "en",
        createdAt: isoOffset(-6000),
      },
    ],
    boardItems,
    phrases: [
      { id: "phr_1", userId, phrase: "I would like to take a break now.", category: "Needs", createdAt: isoOffset(-5000) },
      { id: "phr_2", userId, phrase: "Could you speak more slowly, please?", category: "Conversation", createdAt: isoOffset(-4900) },
      { id: "phr_3", userId, phrase: "I am ready to begin.", category: "Routine", createdAt: isoOffset(-4800) },
    ],
    reminders: [
      {
        id: "rem_1",
        userId,
        title: "Take morning medication",
        description: "Take blood pressure tablet with breakfast.",
        scheduledAt: isoOffset(60),
        timezone: "Asia/Kolkata",
        isCompleted: false,
      },
      {
        id: "rem_2",
        userId,
        title: "Physiotherapy session",
        description: "Bring the exercise band.",
        scheduledAt: isoOffset(60 * 48),
        timezone: "Asia/Kolkata",
        isCompleted: false,
      },
      {
        id: "rem_3",
        userId,
        title: "Drink water",
        description: "",
        scheduledAt: isoOffset(-120),
        timezone: "Asia/Kolkata",
        isCompleted: true,
      },
    ],
    activities: [
      { id: "act_1", userId, module: "vision", action: "Image described", detail: "boarding-pass.png", createdAt: isoOffset(-1440) },
      { id: "act_2", userId, module: "learning", action: "Text summarized", detail: "3-sentence summary", createdAt: isoOffset(-720) },
      { id: "act_3", userId, module: "communication", action: "Phrase spoken", detail: "Could you speak more slowly, please?", createdAt: isoOffset(-300) },
      { id: "act_4", userId, module: "daily-life", action: "Reminder completed", detail: "Drink water", createdAt: isoOffset(-120) },
      { id: "act_5", userId, module: "general", action: "Signed in", detail: "Demo session", createdAt: isoOffset(-60) },
    ],
    feedback: [],
    contacts: [],
  };
}

function hasWindow(): boolean {
  return typeof window !== "undefined";
}

export function loadState(): MockState {
  if (!hasWindow()) {
    return seedState();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded = seedState();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw) as MockState;
    if (parsed && parsed.version === 1 && Array.isArray(parsed.users)) {
      return parsed;
    }
  } catch {
    /* corrupt storage — fall through to reseed */
  }
  const seeded = seedState();
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
  } catch {
    /* storage unavailable (private mode) — keep in-memory copy */
  }
  return seeded;
}

export function saveState(state: MockState): void {
  if (!hasWindow()) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* quota or private mode — state stays in memory for this session */
  }
}

export function resetState(): MockState {
  const seeded = seedState();
  saveState(seeded);
  return seeded;
}

/** Test helper: wipe mock storage between test cases. */
export function __resetMockDbForTests(): void {
  if (hasWindow()) {
    window.localStorage.removeItem(STORAGE_KEY);
  }
}
