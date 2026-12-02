"use client";

/**
 * Accessibility & appearance preferences.
 *
 * Single source of truth for theme (light/dark/system), text scale,
 * high-contrast mode, reduced motion, captions, language, output mode
 * and speech rate. Persisted to localStorage (and to the mock API when
 * signed in — pages call api.preferences.update themselves on save).
 *
 * The values map 1:1 to the `accessibility_preferences` table (Phase 3).
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type {
  AccessibilityPreferences,
  ContrastMode,
  Locale,
  OutputMode,
  ThemePreference,
} from "@/lib/types";
import { DEFAULT_PREFERENCES } from "@/lib/api/mock-db";

const STORAGE_KEY = "accessbridge:prefs:v1";

interface StoredPrefs extends AccessibilityPreferences {
  theme: ThemePreference;
}

interface AccessibilityContextValue {
  /** Preferences shared with the backend. */
  prefs: AccessibilityPreferences;
  theme: ThemePreference;
  /** Resolved theme actually applied to the DOM (never "system"). */
  resolvedTheme: "light" | "dark";
  setTheme: (theme: ThemePreference) => void;
  updatePrefs: (patch: Partial<AccessibilityPreferences>) => void;
  /** Replace all prefs (e.g. after signing in or finishing onboarding). */
  replacePrefs: (prefs: AccessibilityPreferences & { theme?: ThemePreference }) => void;
  resetToDefaults: () => void;
}

const AccessibilityContext = createContext<AccessibilityContextValue | null>(null);

function clamp(value: number, min: number, max: number, fallback: number): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function sanitize(stored: Partial<StoredPrefs> | null): StoredPrefs {
  const base = { ...DEFAULT_PREFERENCES, ...stored };
  return {
    textScale: clamp(base.textScale, 0.85, 1.5, 1),
    contrastMode: base.contrastMode === "high" ? "high" : "normal",
    reducedMotion: Boolean(base.reducedMotion),
    captionsEnabled: Boolean(base.captionsEnabled),
    preferredLanguage: (["en", "hi", "kn", "es"] as Locale[]).includes(base.preferredLanguage)
      ? base.preferredLanguage
      : "en",
    outputMode: (["screen", "speech", "both"] as OutputMode[]).includes(base.outputMode)
      ? base.outputMode
      : "both",
    speechRate: clamp(base.speechRate, 0.5, 2, 1),
    theme: (["light", "dark", "system"] as ThemePreference[]).includes(
      (stored as StoredPrefs | null)?.theme ?? "system"
    )
      ? ((stored as StoredPrefs | null)?.theme as ThemePreference)
      : "system",
  };
}

function readStored(): StoredPrefs {
  if (typeof window === "undefined") return sanitize(null);
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return sanitize(raw ? (JSON.parse(raw) as Partial<StoredPrefs>) : null);
  } catch {
    return sanitize(null);
  }
}

function systemPrefersDark(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

export function AccessibilityProvider({ children }: { children: ReactNode }) {
  const [stored, setStored] = useState<StoredPrefs>(() => readStored());
  const [systemDark, setSystemDark] = useState<boolean>(() => systemPrefersDark());

  // Track OS colour-scheme changes while theme = "system".
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const query = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = (event: MediaQueryListEvent) => setSystemDark(event.matches);
    query.addEventListener("change", handler);
    return () => query.removeEventListener("change", handler);
  }, []);

  const resolvedTheme: "light" | "dark" =
    stored.theme === "system" ? (systemDark ? "dark" : "light") : stored.theme;

  // Apply every preference to <html> so CSS tokens react immediately.
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme", resolvedTheme);
    root.setAttribute("data-contrast", stored.contrastMode);
    root.setAttribute("data-reduced-motion", String(stored.reducedMotion));
    root.style.setProperty("--text-scale", String(stored.textScale));
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
    } catch {
      /* private mode — preferences stay in memory */
    }
  }, [stored, resolvedTheme]);

  const updatePrefs = useCallback((patch: Partial<AccessibilityPreferences>) => {
    setStored((prev) => sanitize({ ...prev, ...patch }));
  }, []);

  const replacePrefs = useCallback(
    (prefs: AccessibilityPreferences & { theme?: ThemePreference }) => {
      setStored((prev) => sanitize({ ...prev, ...prefs }));
    },
    []
  );

  const setTheme = useCallback((theme: ThemePreference) => {
    setStored((prev) => sanitize({ ...prev, theme }));
  }, []);

  const resetToDefaults = useCallback(() => {
    setStored(sanitize({ theme: "system" }));
  }, []);

  const { theme, ...prefs } = stored;

  const value = useMemo<AccessibilityContextValue>(
    () => ({
      prefs,
      theme,
      resolvedTheme,
      setTheme,
      updatePrefs,
      replacePrefs,
      resetToDefaults,
    }),
    [prefs, theme, resolvedTheme, setTheme, updatePrefs, replacePrefs, resetToDefaults]
  );

  return (
    <AccessibilityContext.Provider value={value}>
      {children}
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility(): AccessibilityContextValue {
  const context = useContext(AccessibilityContext);
  if (!context) {
    throw new Error("useAccessibility must be used within AccessibilityProvider");
  }
  return context;
}

export type { ContrastMode };
