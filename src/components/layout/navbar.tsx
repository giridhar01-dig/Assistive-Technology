"use client";

/**
 * Public-site navbar with accessible mobile disclosure menu.
 * The mobile menu button controls aria-expanded; the panel closes on
 * Escape and after a link is chosen.
 */

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/icons";
import { AccessibilityToolbar } from "@/components/layout/accessibility-toolbar";
import { Dropdown } from "@/components/ui/dropdown";
import { useAuth } from "@/contexts/auth-context";
import { APP_NAME } from "@/lib/utils/constants";
import { cn } from "@/lib/utils/cn";

const NAV_LINKS = [
  { href: "/features", label: "Features" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

const LEARN_LINKS = [
  { href: "/assistive-technology", label: "Assistive Technology Hub", icon: "sparkles" },
  { href: "/disability-awareness", label: "Disability Awareness & Inclusion", icon: "users" },
  { href: "/resources", label: "Government Support & Resources", icon: "shield" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const { status, user, signOut } = useAuth();
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // Close the mobile menu when the route changes — tracked during render
  // (React's "adjusting state on prop change" pattern, no effect needed).
  const [prevPath, setPrevPath] = useState(pathname);
  if (prevPath !== pathname) {
    setPrevPath(pathname);
    setMenuOpen(false);
  }

  // Close on Escape and return focus to the toggle.
  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const isActive = (href: string) =>
    pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));

  const isLearnActive = LEARN_LINKS.some((l) => isActive(l.href));

  const authArea = (
    <div className="flex items-center gap-2">
      {status === "authenticated" && user ? (
        <>
          <Link href="/dashboard" className="ui-btn ui-btn-primary ui-btn-sm">
            Dashboard
          </Link>
          <button
            type="button"
            onClick={() => void signOut()}
            className="ui-btn ui-btn-ghost ui-btn-sm"
          >
            Sign out
          </button>
        </>
      ) : (
        <>
          <Link href="/login" className="ui-btn ui-btn-ghost ui-btn-sm">
            Log in
          </Link>
          <Link href="/register" className="ui-btn ui-btn-primary ui-btn-sm">
            Get started
          </Link>
        </>
      )}
    </div>
  );

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2 font-bold text-text no-underline"
          aria-label={`${APP_NAME} home`}
        >
          <span aria-hidden="true" className="flex size-9 items-center justify-center rounded-lg bg-primary text-on-primary">
            <Icon name="logo" size={22} />
          </span>
          <span className="text-lg tracking-tight">
            AccessBridge <span className="text-primary-text">AI</span>
          </span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          <Dropdown
            align="start"
            label="Learn and Explore"
            items={LEARN_LINKS.map((item) => ({
              id: item.href,
              label: item.label,
              icon: item.icon,
              onSelect: () => router.push(item.href),
            }))}
            trigger={(props) => (
              <button
                type="button"
                {...props}
                className={cn(
                  "inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-semibold transition-colors",
                  isLearnActive
                    ? "bg-primary-soft text-primary-text"
                    : "text-text hover:bg-surface-2"
                )}
              >
                Learn &amp; Explore
                <Icon name="chevron-down" size={16} />
              </button>
            )}
          />
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive(link.href) ? "page" : undefined}
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-semibold no-underline transition-colors",
                isActive(link.href)
                  ? "bg-primary-soft text-primary-text"
                  : "text-text hover:bg-surface-2"
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <AccessibilityToolbar compact />
          {authArea}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <AccessibilityToolbar compact />
          <button
            ref={menuButtonRef}
            type="button"
            className="flex size-10 items-center justify-center rounded-lg border border-border bg-surface"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <Icon name={menuOpen ? "x" : "menu"} size={22} />
          </button>
        </div>
      </div>

      {menuOpen ? (
        <div
          id="mobile-menu"
          ref={panelRef}
          className="border-t border-border bg-surface px-4 py-4 md:hidden"
        >
          <nav aria-label="Mobile" className="flex flex-col gap-1">
            <p className="px-3 pt-1 text-xs font-bold uppercase tracking-wider text-muted">
              Learn &amp; Explore
            </p>
            {LEARN_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={cn(
                  "flex items-center gap-2 rounded-lg px-3 py-2.5 text-base font-semibold no-underline",
                  isActive(link.href)
                    ? "bg-primary-soft text-primary-text"
                    : "text-text hover:bg-surface-2"
                )}
              >
                <Icon name={link.icon} size={18} />
                {link.label}
              </Link>
            ))}
            <p className="mt-2 px-3 pt-2 text-xs font-bold uppercase tracking-wider text-muted border-t border-border">
              Platform
            </p>
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={cn(
                  "rounded-lg px-3 py-3 text-base font-semibold no-underline",
                  isActive(link.href)
                    ? "bg-primary-soft text-primary-text"
                    : "text-text hover:bg-surface-2"
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="mt-4 border-t border-border pt-4">{authArea}</div>
        </div>
      ) : null}
    </header>
  );
}
