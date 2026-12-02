/**
 * Local development auth provider (TEMPORARY until Supabase is wired
 * with real credentials — see Phase 3). Issues HS256 JWTs signed with
 * the configured JWT_SECRET and hashes passwords with scrypt.
 */

import jwt from "jsonwebtoken";
import { randomUUID } from "node:crypto";
import type { AppConfig } from "../config/env";
import { ApiError } from "../utils/errors";
import { hashPassword, verifyPassword } from "../utils/password";
import type { Repositories } from "../repositories/interfaces";
import { DEMO_EMAIL, DEMO_PASSWORD } from "../repositories/in-memory";
import type { UserRecord } from "../types";
import type { AuthProvider, AuthResult, VerifiedToken } from "./auth-provider";

export class LocalAuthProvider implements AuthProvider {
  readonly name = "local" as const;

  constructor(
    private readonly config: AppConfig,
    private readonly repos: Repositories
  ) {}

  async ensureSeeded(): Promise<void> {
    const existing = await this.repos.users.findByEmail(DEMO_EMAIL);
    if (!existing) {
      // Demo record shell is seeded by the repository layer.
      return;
    }
    if (!existing.passwordHash) {
      const hash = await hashPassword(DEMO_PASSWORD);
      await this.repos.users.updatePasswordHash(existing.id, hash);
    }
  }

  async register(input: {
    email: string;
    password: string;
    displayName: string;
  }): Promise<AuthResult> {
    const email = input.email.trim().toLowerCase();
    const existing = await this.repos.users.findByEmail(email);
    if (existing) {
      throw ApiError.conflict("email_taken", "An account with this email already exists", {
        email: "This email is already registered",
      });
    }
    const profile = {
      id: `usr_${randomUUID().replace(/-/g, "").slice(0, 16)}`,
      email,
      displayName: input.displayName.trim(),
      preferredLocale: "en" as const,
      role: "user" as const,
      onboarded: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const record: UserRecord = {
      id: profile.id,
      email,
      passwordHash: await hashPassword(input.password),
      profile,
      preferences: {
        textScale: 1,
        contrastMode: "normal",
        reducedMotion: false,
        captionsEnabled: true,
        preferredLanguage: "en",
        outputMode: "both",
        speechRate: 1,
      },
    };
    await this.repos.users.create(record);
    return this.issue(record);
  }

  async login(input: { email: string; password: string }): Promise<AuthResult> {
    const record = await this.repos.users.findByEmail(input.email.trim().toLowerCase());
    const invalid = ApiError.unauthorized("invalid_credentials", "Incorrect email or password");
    if (!record || !record.passwordHash) throw invalid;
    const valid = await verifyPassword(input.password, record.passwordHash);
    if (!valid) throw invalid;
    return this.issue(record);
  }

  async verifyToken(token: string): Promise<VerifiedToken | null> {
    try {
      const payload = jwt.verify(token, this.config.jwtSecret, {
        algorithms: ["HS256"],
      });
      if (typeof payload === "string") return null;
      const sub = payload.sub;
      const jti = payload.jti;
      if (typeof sub !== "string" || typeof jti !== "string") return null;
      const expMs =
        typeof payload.exp === "number" ? payload.exp * 1000 : Date.now();
      return { userId: sub, jti, expiresAtMs: expMs };
    } catch {
      return null;
    }
  }

  async revokeToken(_token: string, verified: VerifiedToken): Promise<void> {
    const remaining = Math.max(verified.expiresAtMs - Date.now(), 0);
    await this.repos.tokens.add(verified.jti, verified.expiresAtMs);
    // Keep entry at least until natural expiry; remaining logged for clarity.
    void remaining;
  }

  private async issue(record: UserRecord): Promise<AuthResult> {
    const jti = randomUUID();
    const secret = this.config.jwtSecret;
    const expiresIn = this.config.jwtExpiresIn;
    const token = await new Promise<string>((resolve, reject) => {
      jwt.sign({ jti }, secret, { algorithm: "HS256", subject: record.id, expiresIn: expiresIn as jwt.SignOptions["expiresIn"] }, (err, signed) => {
        if (err || !signed) reject(err ?? new Error("sign failed"));
        else resolve(signed);
      });
    });
    const decoded = jwt.decode(token) as { exp?: number } | null;
    const expiresAt = new Date((decoded?.exp ?? Math.floor(Date.now() / 1000)) * 1000).toISOString();
    return { user: record, accessToken: token, expiresAt };
  }
}
