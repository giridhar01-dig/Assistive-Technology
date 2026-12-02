/**
 * Auth provider abstraction.
 *
 * Two implementations:
 *  - LocalAuthProvider  (development/test fallback): signs/verifies its
 *    own JWTs with jsonwebtoken; passwords hashed via node:crypto scrypt.
 *  - SupabaseAuthProvider: uses Supabase Auth (admin API + JWT
 *    verification) when SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY are set.
 *
 * The app selects one at boot from config; routes only see this interface.
 */

import type { Profile, UserRecord } from "../types";

export interface VerifiedToken {
  userId: string;
  jti: string;
  /** Epoch ms when the token expires. */
  expiresAtMs: number;
}

export interface AuthResult {
  user: UserRecord;
  accessToken: string;
  expiresAt: string;
}

export interface AuthProvider {
  readonly name: "local" | "supabase";
  register(input: {
    email: string;
    password: string;
    displayName: string;
  }): Promise<AuthResult>;
  login(input: { email: string; password: string }): Promise<AuthResult>;
  verifyToken(token: string): Promise<VerifiedToken | null>;
  /** Best-effort server-side revocation (local: denylist; supabase: admin sign-out). */
  revokeToken(token: string, verified: VerifiedToken): Promise<void>;
  /** Ensure the demo user exists (local provider seeds demo credentials). */
  ensureSeeded?(): Promise<void>;
}

export type { Profile, UserRecord };
