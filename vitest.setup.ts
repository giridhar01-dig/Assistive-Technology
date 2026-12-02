import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, vi } from "vitest";
import { __resetMockDbForTests } from "@/lib/api/mock-db";

// Node 26+ exposes a non-functional global localStorage when --localstorage-file
// is omitted, which leaves jsdom's window.localStorage undefined. Provide a
// standard in-memory Storage fallback so tests work across Node versions.
function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.get(String(key)) ?? null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(String(key));
    },
    setItem(key: string, value: string) {
      store.set(String(key), String(value));
    },
  };
}

function ensureLocalStorage() {
  let valid = false;
  try {
    valid = typeof window.localStorage !== "undefined" && typeof window.localStorage.clear === "function";
  } catch {
    valid = false;
  }
  if (!valid) {
    const fallback = createMemoryStorage();
    Object.defineProperty(window, "localStorage", { value: fallback, writable: true, configurable: true });
    Object.defineProperty(globalThis, "localStorage", { value: fallback, writable: true, configurable: true });
  }
}

ensureLocalStorage();

// jsdom does not implement matchMedia — stub theme/media queries.
if (!window.matchMedia) {
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}

// jsdom lacks URL.createObjectURL (used by file/audio previews).
if (!URL.createObjectURL) {
  URL.createObjectURL = vi.fn(() => "blob:mock");
  URL.revokeObjectURL = vi.fn();
}

beforeEach(() => {
  __resetMockDbForTests();
});

afterEach(() => {
  cleanup();
  window.localStorage.clear();
});
