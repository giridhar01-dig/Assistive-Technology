import { defineConfig, devices } from "@playwright/test";

/**
 * Phase 4 E2E — full-stack project.
 *
 * Boots the REAL stack: FastAPI ai-service (:8123), Express backend (:4000,
 * in-memory repos, local storage), and the Next.js frontend (:3000) wired to
 * the backend via NEXT_PUBLIC_API_URL. Proves end-to-end API integration
 * including AI jobs against the live ai-service.
 */
const BACKEND = "http://localhost:4000";
const AI = "http://localhost:8123";

export default defineConfig({
  testDir: "./e2e/api",
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: 1,
  reporter: [["list"]],
  timeout: 90_000,
  expect: { timeout: 15_000 },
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
  webServer: [
    {
      command: "python3 -m uvicorn app.main:app --host 127.0.0.1 --port 8123",
      cwd: "./ai-service",
      url: `${AI}/health`,
      reuseExistingServer: true,
      timeout: 120_000,
    },
    {
      command: "npm run dev",
      cwd: "./backend",
      url: `${BACKEND}/api/v1/health`,
      reuseExistingServer: true,
      timeout: 120_000,
      env: {
        PORT: "4000",
        JWT_SECRET: "e2e-stack-secret-not-for-production",
        CORS_ORIGINS: "http://localhost:3000",
        RATE_LIMIT_MAX: "500",
        AUTH_RATE_LIMIT_MAX: "200",
        AI_SERVICE_URL: "http://localhost:8123",
      },
    },
    {
      // NEXT_PUBLIC_API_URL is inlined at BUILD time — pre-build with it set.
      command: "npm run start",
      url: "http://localhost:3000/favicon.ico",
      reuseExistingServer: true,
      timeout: 300_000,
      env: {
        NEXT_PUBLIC_API_URL: BACKEND,
        NODE_ENV: "production",
      },
    },
  ],
});
