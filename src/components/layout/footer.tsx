import Link from "next/link";
import { Icon } from "@/components/icons";
import { APP_NAME, TAGLINE } from "@/lib/utils/constants";

// Evaluated once at module load (build time) — safe for prerendering,
// unlike calling new Date() inside the component body.
const CURRENT_YEAR = new Date().getFullYear();

const FOOTER_LINKS: { heading: string; links: { href: string; label: string }[] }[] = [
  {
    heading: "Learn & Explore",
    links: [
      { href: "/assistive-technology", label: "Assistive Technology Hub" },
      { href: "/disability-awareness", label: "Disability Awareness Centre" },
      { href: "/resources", label: "Government Resources (India)" },
    ],
  },
  {
    heading: "Product",
    links: [
      { href: "/features", label: "Features" },
      { href: "/#modules", label: "Assistants" },
      { href: "/about", label: "About" },
    ],
  },
  {
    heading: "Support & Access",
    links: [
      { href: "/contact", label: "Contact us" },
      { href: "/about#accessibility", label: "Accessibility statement" },
      { href: "/login", label: "Log in" },
      { href: "/register", label: "Create account" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2 font-bold">
            <span aria-hidden="true" className="flex size-8 items-center justify-center rounded-lg bg-primary text-on-primary">
              <Icon name="logo" size={18} />
            </span>
            {APP_NAME}
          </div>
          <p className="mt-3 max-w-xs text-sm text-muted">{TAGLINE}</p>
        </div>

        {FOOTER_LINKS.map((group) => (
          <nav key={group.heading} aria-label={group.heading}>
            <h2 className="text-sm font-bold uppercase tracking-wide text-muted">
              {group.heading}
            </h2>
            <ul className="mt-3 flex flex-col gap-2">
              {group.links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-text no-underline hover:text-primary-text hover:underline"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-border py-5 text-center text-sm text-muted">
        © {CURRENT_YEAR} {APP_NAME}. Built for equal access.
      </div>
    </footer>
  );
}
