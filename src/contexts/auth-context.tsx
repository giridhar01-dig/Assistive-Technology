"use client";

/**
 * Authentication context backed by the MOCK API (Phase 1).
 * Phase 2 swaps the internals for Supabase Auth — the consumer API
 * (useAuth) stays the same.
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import api, { ApiFailure } from "@/lib/api/client";
import type { Profile, Session } from "@/lib/types";

export type AuthStatus = "loading" | "authenticated" | "anonymous";

interface AuthContextValue {
  status: AuthStatus;
  user: Profile | null;
  signIn: (email: string, password: string) => Promise<Session>;
  signUp: (displayName: string, email: string, password: string) => Promise<Session>;
  signOut: () => Promise<void>;
  /** Refresh the profile after a settings/onboarding update. */
  refreshUser: () => Promise<void>;
  updateUser: (patch: Partial<Profile>) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [status, setStatus] = useState<AuthStatus>("loading");
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    // Restore the session on first client load. Deferred to a microtask
    // so the effect body performs no synchronous state updates.
    queueMicrotask(() => {
      if (!mounted.current) return;
      try {
        const existing = api.auth.getSession();
        setSession(existing);
        setStatus(existing ? "authenticated" : "anonymous");
      } catch {
        setStatus("anonymous");
      }
    });
    return () => {
      mounted.current = false;
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const next = await api.auth.login({ email, password });
    setSession(next);
    setStatus("authenticated");
    return next;
  }, []);

  const signUp = useCallback(async (displayName: string, email: string, password: string) => {
    const next = await api.auth.register({ displayName, email, password });
    setSession(next);
    setStatus("authenticated");
    return next;
  }, []);

  const signOut = useCallback(async () => {
    try {
      await api.auth.logout();
    } catch (error) {
      // Logging out locally must always succeed, even if the call fails.
      if (!(error instanceof ApiFailure)) throw error;
    }
    setSession(null);
    setStatus("anonymous");
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const profile = await api.profile.get();
      setSession((prev) => (prev ? { ...prev, user: profile } : prev));
    } catch (error) {
      if (error instanceof ApiFailure && (error.code === "unauthorized" || error.code === "session_expired")) {
        setSession(null);
        setStatus("anonymous");
      }
    }
  }, []);

  const updateUser = useCallback((patch: Partial<Profile>) => {
    setSession((prev) => (prev ? { ...prev, user: { ...prev.user, ...patch } } : prev));
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user: session?.user ?? null,
      signIn,
      signUp,
      signOut,
      refreshUser,
      updateUser,
    }),
    [status, session, signIn, signUp, signOut, refreshUser, updateUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
