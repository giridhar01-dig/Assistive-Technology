import { defineConfig, devices } from "@playwright/test";

// Run against an already-running preview with its same-origin API proxy.
export default defineConfig({
  testDir: "./e2e/preview",
  workers: 1,
  timeout: 60_000,
  expect: { timeout: 15_000 },
  reporter: "list",
  use: { baseURL: process.env.PREVIEW_URL || "http://localhost:4000", ...devices["Desktop Chrome"], trace: "retain-on-failure" },
});
