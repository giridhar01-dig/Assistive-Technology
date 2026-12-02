import { AppShell } from "@/components/layout/app-shell";
import { AuthGuard } from "@/components/auth-guard";

/**
 * Authenticated application area. Every route in this group is wrapped
 * by AuthGuard (client session check) inside the shared app chrome.
 * Server-side enforcement is added in Phase 2.
 */
// Route-group layouts have no distinct route key for LayoutProps, so the
// props are typed directly.
// AuthGuard intentionally withholds protected children until client session
// hydration completes, so opt the (app) subtree out of Next.js 16 instant
// navigation / static-shell validation.
export const instant = false;

export default function AppAreaLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <AppShell>{children}</AppShell>
    </AuthGuard>
  );
}
