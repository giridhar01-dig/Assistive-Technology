import { Suspense } from "react";
import type { Metadata } from "next";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";

export const metadata: Metadata = {
  title: {
    template: "%s | AccessBridge AI",
    default: "AI-powered accessibility for everyone",
  },
};

/**
 * Public site chrome: navbar + footer. Marketing, auth and content
 * pages all render inside this group.
 */
// Route-group layouts have no distinct route key for LayoutProps, so the
// props are typed directly.
export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Suspense fallback={<header className="h-16 border-b border-border bg-surface" />}>
        <Navbar />
      </Suspense>
      <main id="main-content" tabIndex={-1} className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  );
}
