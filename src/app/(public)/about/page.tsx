import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { APP_NAME, TAGLINE } from "@/lib/utils/constants";

export const metadata: Metadata = {
  title: "About",
  description: `Learn about the mission behind ${APP_NAME}: equal access to digital information for every ability.`,
};

const VALUES = [
  {
    icon: "accessibility",
    title: "Access as a right",
    body: "Digital information should be usable by everyone, regardless of ability. We treat accessibility as a requirement, not an add-on.",
  },
  {
    icon: "shield",
    title: "Privacy by design",
    body: "Your files, transcripts and boards belong to you. They are stored privately and never exposed through public links.",
  },
  {
    icon: "users",
    title: "Designed with users",
    body: "Interfaces stay simple, predictable and adjustable — because assistive technology only works when the basics are solid.",
  },
  {
    icon: "sparkles",
    title: "Practical AI",
    body: "AI is used where it removes real barriers: describing images, transcribing speech, simplifying text and more.",
  },
];

const MILESTONES = [
  {
    period: "Phase 1 (now)",
    title: "Complete accessible frontend",
    body: "Full design system, all 16 pages, reusable components and WCAG-targeted interactions — running against mock APIs so every flow is clickable today.",
  },
  {
    period: "Phase 2",
    title: "Backend & AI services",
    body: "Express REST APIs, authentication, async AI job processing and a FastAPI service for vision, speech and text tasks.",
  },
  {
    period: "Phase 3",
    title: "Database & storage",
    body: "PostgreSQL schema, private file storage, row-level security and backup procedures.",
  },
  {
    period: "Phase 4",
    title: "Security & production",
    body: "Hardening, full test suites, audits and deployment of the complete platform.",
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
        About {APP_NAME}
      </h1>
      <p className="mt-4 text-lg text-muted">{TAGLINE}</p>

      <section aria-labelledby="mission" className="mt-10">
        <h2 id="mission" className="text-2xl font-bold">
          Our mission
        </h2>
        <p className="mt-3 leading-relaxed text-text">
          Millions of people are locked out of digital content every day —
          images they cannot see, audio they cannot hear, text that moves too
          fast, interfaces that demand a mouse or a steady hand.{" "}
          {APP_NAME} exists to remove those barriers with one cohesive
          platform: AI-assisted tools for seeing, hearing, communicating,
          learning and managing daily life, wrapped in an interface that is
          itself accessible.
        </p>
      </section>

      <section aria-labelledby="values" className="mt-10">
        <h2 id="values" className="text-2xl font-bold">
          What we believe
        </h2>
        <ul className="mt-5 grid gap-5 sm:grid-cols-2">
          {VALUES.map((value) => (
            <li key={value.title} className="ui-card p-5">
              <span
                aria-hidden="true"
                className="mb-3 flex size-10 items-center justify-center rounded-lg bg-primary-soft text-primary-text"
              >
                <Icon name={value.icon} size={20} />
              </span>
              <h3 className="font-bold">{value.title}</h3>
              <p className="mt-1.5 text-sm text-muted">{value.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="roadmap" className="mt-12">
        <h2 id="roadmap" className="text-2xl font-bold">
          How the platform is being built
        </h2>
        <p className="mt-2 text-muted">
          Development follows four phases, each verified before the next
          begins.
        </p>
        <ol className="mt-5 space-y-4">
          {MILESTONES.map((milestone) => (
            <li
              key={milestone.period}
              className="flex gap-4 rounded-xl border border-border bg-surface p-5"
            >
              <span
                aria-hidden="true"
                className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary-text"
              >
                <Icon name="check" size={18} />
              </span>
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-primary-text">
                  {milestone.period}
                </p>
                <h3 className="mt-0.5 font-bold">{milestone.title}</h3>
                <p className="mt-1 text-sm text-muted">{milestone.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section
        id="accessibility"
        aria-labelledby="a11y-statement"
        className="mt-12 scroll-mt-20 rounded-xl border-2 border-primary bg-primary-soft p-6"
      >
        <h2 id="a11y-statement" className="text-2xl font-bold">
          Accessibility statement
        </h2>
        <p className="mt-3 leading-relaxed text-text">
          {APP_NAME} targets WCAG 2.2 Level AA. The interface supports
          keyboard-only operation, visible focus indicators, semantic
          headings, screen-reader-friendly labels, adjustable text size,
          high-contrast and dark themes, reduced-motion support and
          accessible error announcements.
        </p>
        <p className="mt-3 leading-relaxed text-text">
          Known limitations are documented in the project reports. If you
          encounter a barrier, please{" "}
          <Link href="/contact" className="font-semibold text-primary-text underline">
            tell us about it
          </Link>{" "}
          — we treat accessibility issues as priority bugs.
        </p>
      </section>

      <div className="mt-12 flex flex-wrap gap-3">
        <Link href="/register" className="ui-btn ui-btn-primary">
          Create an account
        </Link>
        <Link href="/contact" className="ui-btn ui-btn-secondary">
          Contact us
        </Link>
      </div>
    </div>
  );
}
