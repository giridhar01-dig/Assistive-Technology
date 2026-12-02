/**
 * Auth service: registration, login, logout/session handling and
 * password recovery request handling. Routes call this; it delegates
 * credential work to the configured AuthProvider.
 */

import { ApiError } from "../utils/errors";
import type { Repositories } from "../repositories/interfaces";
import type { Session, UserRecord } from "../types";
import type { AuthProvider, AuthResult } from "./auth-provider";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export class AuthService {
  constructor(
    private readonly repos: Repositories,
    private readonly provider: AuthProvider
  ) {}

  get providerName(): "local" | "supabase" {
    return this.provider.name;
  }

  async register(input: {
    displayName: string;
    email: string;
    password: string;
  }): Promise<Session> {
    this.assertValidRegistration(input);
    const result = await this.provider.register({
      email: input.email,
      password: input.password,
      displayName: input.displayName,
    });
    await this.logActivity(result.user, "general", "Account created", input.email);
    return this.toSession(result);
  }

  async login(input: { email: string; password: string }): Promise<Session> {
    if (!EMAIL_RE.test(input.email.trim())) {
      throw ApiError.unauthorized("invalid_credentials", "Incorrect email or password");
    }
    const result = await this.provider.login(input);
    await this.logActivity(result.user, "general", "Signed in", input.email);
    return this.toSession(result);
  }

  async logout(verified: { userId: string; jti: string; expiresAtMs: number }): Promise<void> {
    // Revoke this token (denylist until natural expiry).
    await this.repos.tokens.add(verified.jti, verified.expiresAtMs);
  }

  /** Verify a bearer token → session or null. */
  async getSession(token: string): Promise<Session | null> {
    const verified = await this.provider.verifyToken(token);
    if (!verified) return null;
    if (await this.repos.tokens.has(verified.jti)) return null;
    const user = await this.repos.users.findById(verified.userId);
    if (!user) return null;
    const expiresAt = new Date(verified.expiresAtMs).toISOString();
    return { user: user.profile, accessToken: token, expiresAt };
  }

  /**
   * Password recovery request. Always returns the same neutral message
   * so the endpoint cannot be used to probe which emails are registered.
   * (Email delivery itself is configured in Phase 3/4.)
   */
  async requestPasswordReset(email: string): Promise<{ message: string }> {
    if (!EMAIL_RE.test(email.trim())) {
      throw ApiError.badRequest(
        "validation_error",
        "Invalid request body",
        { email: "Enter a valid email address" }
      );
    }
    void this.repos.users.findByEmail(email.trim().toLowerCase()); // lookup happens in Phase 3 mailer
    return {
      message: "If an account exists for that email, a reset link has been sent.",
    };
  }

  async ensureSeeded(): Promise<void> {
    await this.provider.ensureSeeded?.();
  }

  private assertValidRegistration(input: {
    displayName: string;
    email: string;
    password: string;
  }): void {
    const fields: Record<string, string> = {};
    if (input.displayName.trim().length < 2) {
      fields.displayName = "Enter at least 2 characters";
    }
    if (!EMAIL_RE.test(input.email.trim())) {
      fields.email = "Enter a valid email address";
    }
    if (input.password.length < 8) {
      fields.password = "Password must be at least 8 characters";
    }
    if (Object.keys(fields).length > 0) {
      throw ApiError.badRequest("validation_error", "Invalid request body", fields);
    }
  }

  private toSession(result: AuthResult): Session {
    return {
      user: result.user.profile,
      accessToken: result.accessToken,
      expiresAt: result.expiresAt,
    };
  }

  private async logActivity(
    user: UserRecord,
    module: "general",
    action: string,
    detail: string
  ): Promise<void> {
    await this.repos.activity.create({
      id: `act_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`,
      userId: user.id,
      module,
      action,
      detail,
      createdAt: new Date().toISOString(),
    });
  }
}
