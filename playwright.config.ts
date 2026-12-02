import { defineConfig, devices } from "@playwright/test";

/**
 * Phase 4 E2E — UI project (mock API mode).
 *
 * Runs the Next.js dev server WITHOUT NEXT_PUBLIC_API_URL so the frontend
 * uses its built-in mock client: deterministic, no backend required.
 * Full-stack (real backend + AI service) lives in playwright.api.config.ts.
 */
export default defineConfig({
  testDir: "./e2e/ui",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: 1,
  reporter: [["list"]],
  timeout: 60_000,
  expect: { timeout: 10_000 },
  use: {
    baseURL: "http://localhost:3000",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    // Serves a PRE-BUILT production bundle (build separately first — see
    // README): the dev server gets OOM-killed on this 2GB host.
    command: "npm run start",
    url: "http://localhost:3000/favicon.ico",
    reuseExistingServer: true,
    timeout: 300_000,
    env: {
      // Empty string ⇒ falsy ⇒ mock client (never point this at a backend here).
      NEXT_PUBLIC_API_URL: "",
      NODE_ENV: "production",
    },
  },
});
