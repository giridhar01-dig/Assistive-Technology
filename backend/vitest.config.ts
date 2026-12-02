import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    // AI job tests use short timers; keep files sequential for determinism.
    fileParallelism: false,
    testTimeout: 15_000,
    env: {
      NODE_ENV: "test",
      JWT_SECRET: "test-secret-not-for-production",
      RATE_LIMIT_MAX: "0",
      AUTH_RATE_LIMIT_MAX: "0",
      ALLOW_AI_SIMULATION: "true",
      ALLOW_DEMO_RESET: "true",
    },
  },
});
