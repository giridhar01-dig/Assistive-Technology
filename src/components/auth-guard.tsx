"use client";

/**
 * Route guard for authenticated areas. Shows a loading state until the
 * session is restored, then renders children or redirects to /login.
 * (Phase 2 will additionally enforce auth server-side via middleware.)
 */

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useAuth } from "@/contexts/auth-context";
import { LoadingState } from "@/components/ui/card";

export function AuthGuard({ children }: { children: ReactNode }) {
  const { status } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (status === "anonymous") {
      router.replace("/login");
    }
  }, [status, router]);

  if (status === "loading" || status === "anonymous") {
    return (
      <div className="flex min-h-[50vh] items-center justify-center p-6">
        <LoadingState label="Checking your session…" />
      </div>
    );
  }

  return <>{children}</>;
}
