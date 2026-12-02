import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { MODULES } from "@/lib/utils/constants";

export const metadata: Metadata = {
  title: "Features",
  description:
    "Explore every assistant in AccessBridge AI — vision, hearing, communication, learning, hands-free and daily-life tools.",
};

const MODULE_DETAILS: Record<string, { bullets: string[] }> = {
  vision: {
    bullets: [
      "Describe images in plain language for listeners",
      "Extract printed text from photos (OCR)",
      "Read PDF documents aloud with text-to-speech",
      "Copy or download every result",
    ],
  },
  hearing: {
    bullets: [
      "Transcribe uploaded audio recordings",
      "Timestamped speaker segments (demo format)",
      "Caption-friendly transcript display",
      "Download transcripts as text files",
    ],
  },
  communication: {
    bullets: [
      "Picture boards with tap-to-speak tiles",
      "Build sentences tile by tile, then speak them",
      "Save frequently used phrases by category",
      "Create and edit multiple boards",
    ],
  },
  learning: {
    bullets: [
      "Simplify complex text into plainer language",
      "Summarize long passages into key sentences",
      "Reading-level aware options",
      "Listen to results with built-in speech output",
    ],
  },
  "hands-free": {
    bullets: [
      "Voice commands to navigate and control the app",
      "Works alongside full keyboard navigation",
      "Command log with instant feedback",
      "Falls back to typed commands when no mic is available",
    ],
  },
  "daily-life": {
    bullets: [
      "Create, edit and complete reminders",
      "Upcoming / completed filtering",
      "Timezone-aware scheduling",
      "Gentle confirmation states",
    ],
  },
};

const PLATFORM_FEATURES = [
  {
    icon: "accessibility",
    title: "Accessibility toolbar",
    body: "Text size, high contrast, reduced motion and theme controls available on every screen.",
    anchor: "accessibility-tools",
  },
  {
    icon: "shield",
    title: "Private by default",
    body: "Accounts, boards, files and history are scoped to you. Demo data stays in your browser during Phase 1.",
    anchor: null,
  },
  {
    icon: "clock",
    title: "Activity history",
    body: "A searchable log of everything you do, with filters and one-click cleanup.",
    anchor: null,
  },
  {
    icon: "terminal",
    title: "Keyboard shortcuts",
    body: "Hands-Free Assistant documents every shortcut; all controls are tab-reachable with visible focus.",
    anchor: null,
  },
  {
    icon: "bell",
    title: "Live status messages",
    body: "Success, error and progress messages are announced to screen readers automatically.",
    anchor: null,
  },
  {
    icon: "globe",
    title: "Four interface languages",
    body: "English, Hindi, Kannada and Spanish preferences carried through your profile.",
    anchor: null,
  },
];

export default function FeaturesPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
          Features
        </h1>
        <p className="mt-4 text-lg text-muted">
          Six focused assistants plus a platform designed around
          accessibility. Here is everything you can do.
        </p>
      </div>

      {/* Assistants */}
      <section aria-labelledby="assistants-heading" className="mt-12">
        <h2 id="assistants-heading" className="text-2xl font-bold">
          The assistants
        </h2>
        <div className="mt-6 space-y-6">
          {MODULES.map((module) => (
            <article
              key={module.id}
              className="ui-card flex flex-col gap-5 p-6 sm:flex-row"
            >
              <span
                aria-hidden="true"
                className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary-text"
              >
                <Icon name={module.icon} size={24} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-3">
                  <h3 className="text-lg font-bold">{module.name}</h3>
                  {module.supports.map((support) => (
                    <span
                      key={support}
                      className="rounded-full bg-surface-2 px-2.5 py-0.5 text-xs font-semibold"
                    >
                      {support}
                    </span>
                  ))}
                </div>
                <p className="mt-1.5 text-muted">{module.shortDescription}</p>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {MODULE_DETAILS[module.id]?.bullets.map((bullet) => (
                    <li key={bullet} className="flex items-start gap-2 text-sm">
                      <Icon
                        name="check"
                        size={16}
                        className="mt-0.5 shrink-0 text-success-text"
                      />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-4">
                  <Link href={module.href} className="ui-btn ui-btn-secondary ui-btn-sm">
                    Open {module.name.replace(" Assistant", "")} Assistant
                    <Icon name="arrow-right" size={16} />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Platform */}
      <section
        id="accessibility-tools"
        aria-labelledby="platform-heading"
        className="mt-14 scroll-mt-20"
      >
        <h2 id="platform-heading" className="text-2xl font-bold">
          Built into the platform
        </h2>
        <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PLATFORM_FEATURES.map((feature) => (
            <li key={feature.title} className="ui-card p-5">
              <span
                aria-hidden="true"
                className="mb-3 flex size-10 items-center justify-center rounded-lg bg-primary-soft text-primary-text"
              >
                <Icon name={feature.icon} size={20} />
              </span>
              <h3 className="font-bold">{feature.title}</h3>
              <p className="mt-1.5 text-sm text-muted">{feature.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-14 rounded-xl border-2 border-primary bg-primary-soft p-6 text-center">
        <h2 className="text-xl font-bold">Try every feature now</h2>
        <p className="mt-2 text-muted">
          Phase 1 runs on seeded demo data — sign in with one click and
          explore.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Link href="/register" className="ui-btn ui-btn-primary">
            Create account
          </Link>
          <Link href="/login" className="ui-btn ui-btn-secondary">
            Log in
          </Link>
        </div>
      </div>
    </div>
  );
}
