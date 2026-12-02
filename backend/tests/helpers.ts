/**
 * Shared test helpers: app factory with fake AI client + seeded users.
 */

import type { Express } from "express";
import request from "supertest";
import { loadConfig, type AppConfig } from "../src/config/env";
import { createApp } from "../src/app";
import { createInMemoryRepositories, DEMO_EMAIL, DEMO_PASSWORD } from "../src/repositories/in-memory";
import type { Repositories } from "../src/repositories/interfaces";
import { AiError, type AiClient, type AiTaskRequest, type AiTaskResponse } from "../src/ai/client";
export { AiError } from "../src/ai/client";
export type { AiClient } from "../src/ai/client";
import type { AuthService } from "../src/services/auth";

export class FakeAiClient implements AiClient {
  calls: AiTaskRequest[] = [];
  /** When set, run() throws this error. */
  failure: AiError | null = null;
  /** Delay before resolving (ms). */
  delayMs = 0;
  provider = "fake-ai";

  async run(req: AiTaskRequest): Promise<AiTaskResponse> {
    this.calls.push(req);
    if (this.delayMs > 0) {
      await new Promise((r) => setTimeout(r, this.delayMs));
    }
    if (this.failure) throw this.failure;
    return {
      text: `fake result for ${req.task}`,
      provider: this.provider,
      meta: { task: req.task },
    };
  }
}

export interface TestContext {
  app: Express;
  repos: Repositories;
  ai: AiClient;
  config: AppConfig;
}

export function makeTestApp(
  overrides: Partial<AppConfig> = {},
  options: { aiClient?: AiClient } = {}
): TestContext {
  const base = loadConfig();
  const config: AppConfig = { ...base, ...overrides };
  const repos = createInMemoryRepositories();
  const ai = options.aiClient ?? new FakeAiClient();
  const app = createApp({ config, repos, aiClient: ai });
  return { app, repos, ai, config };
}

export interface TestUser {
  id: string;
  email: string;
  token: string;
}

/** Register a fresh user and return their session. */
export async function registerUser(
  app: Express,
  overrides: { email?: string; password?: string; displayName?: string } = {}
): Promise<TestUser> {
  const email = overrides.email ?? `user-${Date.now()}-${Math.random().toString(36).slice(2)}@test.dev`;
  const password = overrides.password ?? "Password123";
  const res = await request(app)
    .post("/api/v1/auth/register")
    .send({ displayName: overrides.displayName ?? "Test User", email, password });
  if (res.status !== 201) {
    throw new Error(`register failed: ${res.status} ${JSON.stringify(res.body)}`);
  }
  return {
    id: res.body.data.user.id,
    email,
    token: res.body.data.accessToken as string,
  };
}

/** Login the seeded demo user (seeds credentials on first use). */
export async function loginDemo(app: Express): Promise<TestUser> {
  const auth = (app.locals.services as { auth: AuthService }).auth;
  await auth.ensureSeeded();
  const res = await request(app)
    .post("/api/v1/auth/login")
    .send({ email: DEMO_EMAIL, password: DEMO_PASSWORD });
  if (res.status !== 200) {
    throw new Error(`demo login failed: ${res.status} ${JSON.stringify(res.body)}`);
  }
  return {
    id: res.body.data.user.id,
    email: DEMO_EMAIL,
    token: res.body.data.accessToken as string,
  };
}

export function auth(token: string): Record<string, string> {
  return { Authorization: `Bearer ${token}` };
}

/** Poll a job until it leaves pending/processing (or timeout). */
export async function waitForJob(
  app: Express,
  token: string,
  jobId: string,
  timeoutMs = 5000
): Promise<Record<string, unknown>> {
  const deadline = Date.now() + timeoutMs;
  for (;;) {
    const res = await request(app)
      .get(`/api/v1/jobs/${jobId}`)
      .set(auth(token));
    const job = res.body.data as Record<string, unknown>;
    if (job && job.status !== "pending" && job.status !== "processing") {
      return job;
    }
    if (Date.now() > deadline) {
      throw new Error(`job ${jobId} did not settle in ${timeoutMs}ms (status=${job?.status})`);
    }
    await new Promise((r) => setTimeout(r, 25));
  }
}

export async function getAuthService(app: Express): Promise<AuthService> {
  return (app.locals.services as { auth: AuthService }).auth;
}
