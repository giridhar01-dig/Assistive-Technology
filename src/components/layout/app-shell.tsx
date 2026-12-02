"use client";

/**
 * Authenticated app shell: sidebar navigation + top bar with user menu.
 * On mobile the sidebar becomes a disclosure panel controlled by the
 * top-bar button (aria-expanded / aria-controls).
 */

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icons";
import { AccessibilityToolbar } from "@/components/layout/accessibility-toolbar";
import { Dropdown } from "@/components/ui/dropdown";
import { useAuth } from "@/contexts/auth-context";
import { APP_NAME, MODULES } from "@/lib/utils/constants";
import { cn } from "@/lib/utils/cn";

const NAV_GROUPS: { heading: string; links: { href: string; label: string; icon: string }[] }[] = [
  {
    heading: "Overview",
    links: [
      { href: "/dashboard", label: "Dashboard", icon: "dashboard" },
      { href: "/history", label: "Activity history", icon: "history" },
    ],
  },
  {
    heading: "Assistants",
    links: MODULES.map((module) => ({
      href: module.href,
      label: module.name.replace(" Assistant", ""),
      icon: module.icon,
    })),
  },
  {
    heading: "Learn & Explore",
    links: [
      { href: "/assistive-technology", label: "Assistive Tech Hub", icon: "sparkles" },
      { href: "/disability-awareness", label: "Awareness Centre", icon: "users" },
      { href: "/resources", label: "India & Global Resources", icon: "shield" },
    ],
  },
  {
    heading: "Account",
    links: [
      { href: "/onboarding", label: "Accessibility setup", icon: "accessibility" },
      { href: "/settings", label: "Settings", icon: "settings" },
    ],
  },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, signOut, status } = useAuth();
  const toggleRef = useRef<HTMLButtonElement>(null);

  // Close the mobile sidebar when the route changes — tracked during
  // render (React's "adjusting state on prop change" pattern).
  const [prevPath, setPrevPath] = useState(pathname);
  if (prevPath !== pathname) {
    setPrevPath(pathname);
    setSidebarOpen(false);
  }

  useEffect(() => {
    if (!sidebarOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSidebarOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [sidebarOpen]);

  const groups =
    user?.role === "admin"
      ? [
          ...NAV_GROUPS,
          {
            heading: "Editorial & Admin",
            links: [{ href: "/admin/cms", label: "Content & Verification CMS", icon: "layers" }],
          },
        ]
      : NAV_GROUPS;

  const nav = (
    <nav aria-label="Application" className="flex flex-col gap-5">
      {groups.map((group) => (
        <div key={group.heading}>
          <h2 className="px-3 text-xs font-bold uppercase tracking-wider text-muted">
            {group.heading}
          </h2>
          <ul className="mt-1.5 flex flex-col gap-0.5">
            {group.links.map((link) => {
              const active = pathname === link.href;
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-semibold no-underline transition-colors",
                      active
                        ? "bg-primary-soft text-primary-text"
                        : "text-text hover:bg-surface-2"
                    )}
                  >
                    <Icon name={link.icon} size={18} />
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  const userMenuItems = [
    {
      id: "settings",
      label: "Settings",
      icon: "settings",
      onSelect: () => router.push("/settings"),
    },
    {
      id: "signout",
      label: "Sign out",
      icon: "log-out",
      danger: true,
      onSelect: () => {
        void signOut();
      },
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <header className="sticky top-0 z-30 border-b border-border bg-surface">
        <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              ref={toggleRef}
              type="button"
              className="flex size-10 items-center justify-center rounded-lg border border-border lg:hidden"
              aria-expanded={sidebarOpen}
              aria-controls="app-sidebar"
              aria-label={sidebarOpen ? "Close navigation menu" : "Open navigation menu"}
              onClick={() => setSidebarOpen((prev) => !prev)}
            >
              <Icon name={sidebarOpen ? "x" : "menu"} size={22} />
            </button>
            <Link
              href="/dashboard"
              className="flex items-center gap-2 font-bold text-text no-underline"
              aria-label={`${APP_NAME} dashboard`}
            >
              <span
                aria-hidden="true"
                className="flex size-8 items-center justify-center rounded-lg bg-primary text-on-primary"
              >
                <Icon name="logo" size={18} />
              </span>
              <span className="hidden sm:inline">
                AccessBridge <span className="text-primary-text">AI</span>
              </span>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <AccessibilityToolbar compact />
            <Dropdown
              label="Account menu"
              trigger={(props) => (
                <button
                  type="button"
                  {...props}
                  className="flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-sm font-semibold hover:bg-surface-2"
                >
                  <span
                    aria-hidden="true"
                    className="flex size-7 items-center justify-center rounded-full bg-primary-soft text-primary-text"
                  >
                    <Icon name="user" size={16} />
                  </span>
                  <span className="hidden max-w-32 truncate sm:inline">
                    {status === "authenticated" && user ? user.displayName : "Account"}
                  </span>
                  <Icon name="chevron-down" size={16} />
                </button>
              )}
              items={userMenuItems}
            />
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-7xl flex-1">
        {/* Desktop sidebar */}
        <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-64 shrink-0 overflow-y-auto border-r border-border bg-surface p-4 lg:block">
          {nav}
        </aside>

        {/* Mobile sidebar */}
        {sidebarOpen ? (
          <div
            className="fixed inset-0 top-16 z-20 lg:hidden"
            role="presentation"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setSidebarOpen(false);
            }}
          >
            <div className="absolute inset-0 bg-[var(--overlay)]" aria-hidden="true" />
            <div
              id="app-sidebar"
              className="absolute inset-y-0 left-0 w-72 overflow-y-auto border-r border-border bg-surface p-4 shadow-xl"
            >
              {nav}
            </div>
          </div>
        ) : null}
        {/* Stable id target for aria-controls even when closed */}
        <div id="app-sidebar-anchor" hidden />

        <main id="main-content" tabIndex={-1} className="min-w-0 flex-1 px-4 py-8 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
