/**
 * Supabase Auth provider.
 *
 * Used automatically when SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are
 * present. Registration/login go through the Supabase admin API; token
 * verification delegates to the Supabase client (signature + expiry).
 * API sessions themselves are signed locally so verification stays
 * uniform across providers.
 *
 * ⚠️ TEST STATUS: unit-tested with an injected fake Supabase client
 * (backend/tests/supabase-auth.test.ts). NOT tested against a live
 * Supabase project — no credentials exist in this environment.
 * Phase 3 wires a real project and runs the live integration check.
 */

import type { AppConfig } from "../config/env";
import { ApiError } from "../utils/errors";
import { signApiToken } from "../utils/jwt";
import type { Repositories } from "../repositories/interfaces";
import type { UserRecord } from "../types";
import type { AuthProvider, AuthResult, VerifiedToken } from "./auth-provider";

/** Minimal surface of @supabase/supabase-js we depend on (injectable in tests). */
export interface SupabaseAuthClient {
  auth: {
    admin: {
      createUser(input: {
        email: string;
        password: string;
        email_confirm?: boolean;
        user_metadata?: Record<string, unknown>;
      }): Promise<{ data: { id: string } | null; error: { message: string } | null }>;
    };
    signInWithPassword(input: {
      email: string;
      password: string;
    }): Promise<{
      data: {
        user: { id: string } | null;
        session: { access_token: string; expires_at?: number } | null;
      };
      error: { message: string } | null;
    }>;
    getUser(jwt: string): Promise<{
      data: {
        user: {
          id: string;
          email?: string;
          user_metadata?: Record<string, unknown>;
        } | null;
      };
      error: { message: string } | null;
    }>;
  };
}

const DEFAULT_PREFS = {
  textScale: 1,
  contrastMode: "normal" as const,
  reducedMotion: false,
  captionsEnabled: true,
  preferredLanguage: "en" as const,
  outputMode: "both" as const,
  speechRate: 1,
};

export class SupabaseAuthProvider implements AuthProvider {
  readonly name = "supabase" as const;

  constructor(
    private readonly config: AppConfig,
    private readonly repos: Repositories,
    private readonly client: SupabaseAuthClient
  ) {}

  async register(input: {
    email: string;
    password: string;
    displayName: string;
  }): Promise<AuthResult> {
    const email = input.email.trim().toLowerCase();
    const existing = await this.repos.users.findByEmail(email);
    if (existing) {
      throw ApiError.conflict(
        "email_taken",
        "An account with this email already exists",
        { email: "This email is already registered" }
      );
    }
    const { data, error } = await this.client.auth.admin.createUser({
      email,
      password: input.password,
      email_confirm: true,
      user_metadata: { display_name: input.displayName },
    });
    if (error || !data?.id) {
      throw ApiError.badRequest(
        "registration_failed",
        "Could not create the account"
      );
    }
    const profile = {
      id: data.id,
      email,
      displayName: input.displayName.trim(),
      preferredLocale: "en" as const,
      role: "user" as const,
      onboarded: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const record: UserRecord = {
      id: data.id,
      email,
      profile,
      preferences: { ...DEFAULT_PREFS },
    };
    await this.repos.users.create(record);
    return this.issue(record);
  }

  async login(input: { email: string; password: string }): Promise<AuthResult> {
    const { data, error } = await this.client.auth.signInWithPassword({
      email: input.email.trim().toLowerCase(),
      password: input.password,
    });
    if (error || !data?.user?.id) {
      throw ApiError.unauthorized(
        "invalid_credentials",
        "Incorrect email or password"
      );
    }
    const record = await this.repos.users.findById(data.user.id);
    if (!record) {
      throw ApiError.unauthorized(
        "invalid_credentials",
        "Incorrect email or password"
      );
    }
    return this.issue(record);
  }

  async verifyToken(token: string): Promise<VerifiedToken | null> {
    try {
      const { data, error } = await this.client.auth.getUser(token);
      if (error || !data?.user?.id) return null;
      const parts = token.split(".");
      if (parts.length !== 3) return null;
      const payload = JSON.parse(
        Buffer.from(parts[1]!, "base64url").toString("utf8")
      ) as { exp?: number; jti?: string };
      return {
        userId: data.user.id,
        jti: payload.jti ?? `supabase:${token.slice(0, 16)}`,
        expiresAtMs: (payload.exp ?? Math.floor(Date.now() / 1000)) * 1000,
      };
    } catch {
      return null;
    }
  }

  async revokeToken(_token: string, verified: VerifiedToken): Promise<void> {
    // Process-scoped denylist; global revocation (admin.signOut) is Phase 3.
    await this.repos.tokens.add(verified.jti, verified.expiresAtMs);
  }

  private issue(record: UserRecord): AuthResult {
    const signed = signApiToken(
      this.config.jwtSecret,
      this.config.jwtExpiresIn,
      record.id
    );
    return {
      user: record,
      accessToken: signed.token,
      expiresAt: signed.expiresAt,
    };
  }
}
