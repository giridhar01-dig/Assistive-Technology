import type { AssistantModule, Locale } from "@/lib/types";

export const APP_NAME = "AccessBridge AI";
export const TAGLINE = "One Platform. Multiple Abilities. Equal Access.";

/**
 * Demo account seeded into the MOCK database so reviewers can sign in
 * immediately. Phase 1 only — replaced by Supabase Auth in Phase 2.
 */
export const DEMO_CREDENTIALS = {
  email: "demo@accessbridge.ai",
  password: "Demo1234!",
  displayName: "Demo User",
};

export interface ModuleMeta {
  id: AssistantModule;
  name: string;
  shortDescription: string;
  href: string;
  icon: string;
  /** Disabilities this module primarily supports. */
  supports: string[];
}

export const MODULES: ModuleMeta[] = [
  {
    id: "vision",
    name: "Vision Assistant",
    shortDescription:
      "Image descriptions, OCR, PDF reading and text-to-speech.",
    href: "/vision",
    icon: "eye",
    supports: ["Visual"],
  },
  {
    id: "hearing",
    name: "Hearing Assistant",
    shortDescription: "Speech-to-text, audio transcription and captions.",
    href: "/hearing",
    icon: "ear",
    supports: ["Hearing"],
  },
  {
    id: "communication",
    name: "Communication Assistant",
    shortDescription:
      "Picture-based communication, sentence building and speech output.",
    href: "/communication",
    icon: "message",
    supports: ["Speech", "Cognitive"],
  },
  {
    id: "learning",
    name: "Learning Assistant",
    shortDescription: "Text simplification, summarization and accessible learning.",
    href: "/learning",
    icon: "book",
    supports: ["Cognitive", "Learning"],
  },
  {
    id: "hands-free",
    name: "Hands-Free Assistant",
    shortDescription: "Voice commands and keyboard-based navigation.",
    href: "/hands-free",
    icon: "mic",
    supports: ["Mobility", "Visual"],
  },
  {
    id: "daily-life",
    name: "Daily-Life Assistant",
    shortDescription: "Reminders, schedules and task management.",
    href: "/daily-life",
    icon: "calendar",
    supports: ["Cognitive", "Memory", "Mobility"],
  },
];

export const LOCALES: { value: Locale; label: string }[] = [
  { value: "en", label: "English" },
  { value: "hi", label: "हिन्दी (Hindi)" },
  { value: "kn", label: "ಕನ್ನಡ (Kannada)" },
  { value: "es", label: "Español (Spanish)" },
];

/** Upload rules enforced client-side (backend re-validates in Phase 2). */
export const FILE_RULES = {
  image: {
    label: "Images",
    accept: "image/png,image/jpeg,image/webp",
    extensions: [".png", ".jpg", ".jpeg", ".webp"],
    maxBytes: 10 * 1024 * 1024,
    maxLabel: "10 MB",
  },
  document: {
    label: "Documents",
    accept: "application/pdf,text/plain",
    extensions: [".pdf", ".txt"],
    maxBytes: 10 * 1024 * 1024,
    maxLabel: "10 MB",
  },
  audio: {
    label: "Audio",
    accept: "audio/mpeg,audio/wav,audio/mp4,audio/ogg,audio/x-m4a",
    extensions: [".mp3", ".wav", ".m4a", ".ogg"],
    maxBytes: 25 * 1024 * 1024,
    maxLabel: "25 MB",
  },
  video: {
    label: "Video",
    accept: "video/mp4,video/webm",
    extensions: [".mp4", ".webm"],
    maxBytes: 25 * 1024 * 1024,
    maxLabel: "25 MB",
  },
} as const;

export const ACTIVITY_FILTER_OPTIONS: {
  value: "all" | AssistantModule | "general";
  label: string;
}[] = [
  { value: "all", label: "All modules" },
  { value: "vision", label: "Vision" },
  { value: "hearing", label: "Hearing" },
  { value: "communication", label: "Communication" },
  { value: "learning", label: "Learning" },
  { value: "hands-free", label: "Hands-Free" },
  { value: "daily-life", label: "Daily-Life" },
  { value: "general", label: "General" },
];
