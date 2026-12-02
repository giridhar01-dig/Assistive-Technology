/**
 * SupabaseAuthProvider unit tests with an injected fake Supabase client.
 * (Live Supabase integration is Phase 3 — no credentials here.)
 */

import { describe, expect, it } from "vitest";
import { loadConfig } from "../src/config/env";
import { createInMemoryRepositories } from "../src/repositories/in-memory";
import { SupabaseAuthProvider, type SupabaseAuthClient } from "../src/services/supabase-auth";
import { ApiError } from "../src/utils/errors";

function makeFakeClient(
  overrides: {
    createUser?: SupabaseAuthClient["auth"]["admin"]["createUser"];
    signInWithPassword?: SupabaseAuthClient["auth"]["signInWithPassword"];
    getUser?: SupabaseAuthClient["auth"]["getUser"];
  } = {}
): SupabaseAuthClient {
  return {
    auth: {
      admin: {
        createUser:
          overrides.createUser ??
          (async () => ({ data: { id: "sb-user-1" }, error: null })),
      },
      signInWithPassword:
        overrides.signInWithPassword ??
        (async () => ({
          data: {
            user: { id: "sb-user-1" },
            session: { access_token: "sb-jwt" },
          },
          error: null,
        })),
      getUser:
        overrides.getUser ??
        (async () => ({ data: { user: { id: "sb-user-1" } }, error: null })),
    },
  };
}

describe("SupabaseAuthProvider (faked client)", () => {
  const config = { ...loadConfig(), authProvider: "supabase" as const };

  it("register creates the Supabase user + local profile record", async () => {
    const repos = createInMemoryRepositories();
    const provider = new SupabaseAuthProvider(config, repos, makeFakeClient());

    const result = await provider.register({
      email: "sb@test.dev",
      password: "Password123",
      displayName: "SB User",
    });

    expect(result.user.id).toBe("sb-user-1");
    expect(result.user.profile.email).toBe("sb@test.dev");
    expect(result.accessToken).toBeTruthy();
    expect(await repos.users.findById("sb-user-1")).toBeTruthy();

    // verifyToken accepts the issued API token.
    const verified = await provider.verifyToken(result.accessToken);
    expect(verified?.userId).toBe("sb-user-1");
  });

  it("register surfaces duplicate email as conflict", async () => {
    const repos = createInMemoryRepositories();
    const provider = new SupabaseAuthProvider(config, repos, makeFakeClient());
    await provider.register({
      email: "dup@test.dev",
      password: "Password123",
      displayName: "First",
    });
    await expect(
      provider.register({
        email: "dup@test.dev",
        password: "Password123",
        displayName: "Second",
      })
    ).rejects.toMatchObject({ status: 409, code: "email_taken" });
  });

  it("login maps Supabase errors to invalid_credentials", async () => {
    const repos = createInMemoryRepositories();
    const provider = new SupabaseAuthProvider(
      config,
      repos,
      makeFakeClient({
        signInWithPassword: async () => ({
          data: { user: null, session: null },
          error: { message: "Invalid login credentials" },
        }),
      })
    );

    await expect(
      provider.login({ email: "x@test.dev", password: "nope" })
    ).rejects.toMatchObject({ status: 401, code: "invalid_credentials" });
  });

  it("login requires a matching profile record", async () => {
    const repos = createInMemoryRepositories();
    const provider = new SupabaseAuthProvider(config, repos, makeFakeClient());
    // Supabase says OK but no local profile exists → invalid_credentials.
    await expect(
      provider.login({ email: "ghost@test.dev", password: "x" })
    ).rejects.toMatchObject({ status: 401 });
  });

  it("verifyToken returns null for rejected tokens", async () => {
    const repos = createInMemoryRepositories();
    const provider = new SupabaseAuthProvider(
      config,
      repos,
      makeFakeClient({
        getUser: async () => ({ data: { user: null }, error: { message: "bad token" } }),
      })
    );
    expect(await provider.verifyToken("bad")).toBeNull();
  });

  it("revoked tokens fail verification via denylist", async () => {
    const repos = createInMemoryRepositories();
    const provider = new SupabaseAuthProvider(config, repos, makeFakeClient());
    const signed = await provider.register({
      email: "revoke@test.dev",
      password: "Password123",
      displayName: "Revoke",
    });
    const verified = await provider.verifyToken(signed.accessToken);
    expect(verified).toBeTruthy();

    await provider.revokeToken(signed.accessToken, verified!);
    expect(await repos.tokens.has(verified!.jti)).toBe(true);

    // Auth service-level check: getSession returns null after revocation.
    const { AuthService } = await import("../src/services/auth");
    const auth = new AuthService(repos, provider);
    expect(await auth.getSession(signed.accessToken)).toBeNull();
  });

  it("ApiError shape used across providers stays consistent", () => {
    const err = ApiError.unauthorized("x", "y");
    expect(err.status).toBe(401);
    expect(err.code).toBe("x");
  });
});
