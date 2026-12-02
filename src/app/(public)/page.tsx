import Link from "next/link";
import { Icon } from "@/components/icons";
import { MODULES, APP_NAME, TAGLINE } from "@/lib/utils/constants";

const HOW_IT_WORKS = [
  {
    step: "1",
    title: "Create your account",
    body: "Sign up in under a minute — no credit card, no complicated setup.",
    icon: "user",
  },
  {
    step: "2",
    title: "Set your preferences",
    text: true,
    body: "Choose text size, contrast, motion, captions and speech settings that work for you.",
    icon: "accessibility",
  },
  {
    step: "3",
    title: "Use your assistants",
    body: "Describe images, transcribe audio, build sentences, simplify text and more.",
    icon: "sparkles",
  },
];

const ACCESSIBILITY_FEATURES = [
  {
    icon: "keyboard",
    title: "Keyboard first",
    body: "Every feature is reachable with the keyboard alone, with visible focus outlines everywhere.",
  },
  {
    icon: "eye",
    title: "Screen-reader ready",
    body: "Semantic markup, proper labels and live announcements tested with axe-core.",
  },
  {
    icon: "text-size",
    title: "Flexible text",
    body: "Scale text up to 150% without losing content or breaking layouts.",
  },
  {
    icon: "contrast",
    title: "High contrast & dark mode",
    body: "One-tap switching between light, dark and high-contrast themes.",
  },
  {
    icon: "motion",
    title: "Reduced motion",
    body: "Respects your OS setting and offers its own motion-reduction toggle.",
  },
  {
    icon: "globe",
    title: "Multilingual",
    body: "Interface and output preferences in English, Hindi, Kannada and Spanish.",
  },
];

export default function LandingPage() {
  return (
    <>
      {/* ------------------------------ Hero ------------------------------ */}
      <section className="border-b border-border bg-gradient-to-b from-primary-soft to-bg">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="max-w-3xl">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-1.5 text-sm font-semibold text-primary-text">
              <Icon name="accessibility" size={16} />
              Built for every ability
            </p>
            <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              {TAGLINE}
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-muted">
              {APP_NAME} combines six AI-powered assistants that help people
              with visual, hearing, speech, mobility and cognitive
              disabilities access digital information, communicate and manage
              everyday tasks — all from one platform.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/register" className="ui-btn ui-btn-primary ui-btn-lg">
                Create free account
                <Icon name="arrow-right" size={18} />
              </Link>
              <Link href="/assistive-technology" className="ui-btn ui-btn-secondary ui-btn-lg">
                Assistive Tech Hub
              </Link>
              <Link href="/disability-awareness" className="ui-btn ui-btn-secondary ui-btn-lg">
                Awareness Centre
              </Link>
            </div>
            <p className="mt-4 text-sm text-muted">
              Already have an account?{" "}
              <Link href="/login" className="font-semibold text-primary-text underline">
                Log in
              </Link>
            </p>
          </div>
        </div>
      </section>

      {/* --------------------------- Modules ---------------------------- */}
      <section id="modules" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight">Six assistants, one login</h2>
          <p className="mt-3 text-muted">
            Each module targets a specific need. Use one or combine them —
            your preferences follow you everywhere.
          </p>
        </div>
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {MODULES.map((module) => (
            <li key={module.id}>
              <Link
                href={module.href}
                className="ui-card flex h-full flex-col p-6 no-underline transition-shadow hover:shadow-md"
              >
                <span
                  aria-hidden="true"
                  className="mb-4 flex size-11 items-center justify-center rounded-xl bg-primary-soft text-primary-text"
                >
                  <Icon name={module.icon} size={22} />
                </span>
                <h3 className="text-lg font-bold text-text">{module.name}</h3>
                <p className="mt-2 flex-1 text-sm text-muted">{module.shortDescription}</p>
                <p className="mt-4 flex flex-wrap gap-1.5">
                  {module.supports.map((support) => (
                    <span
                      key={support}
                      className="rounded-full bg-surface-2 px-2.5 py-0.5 text-xs font-semibold text-text"
                    >
                      Supports: {support}
                    </span>
                  ))}
                </p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary-text">
                  Learn more <Icon name="chevron-right" size={16} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-center text-sm text-muted">
          Assistants open with a demo sign-in in Phase 1 — explore every
          screen with the seeded demo account.
        </p>
      </section>

      {/* ----------------------- Learn & Explore ------------------------ */}
      <section className="border-t border-border bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight">
              Learn &amp; Explore: Knowledge for Inclusion
            </h2>
            <p className="mt-3 text-muted">
              Free, fact-checked educational guides on assistive technology,
              disability inclusion and official India &amp; global support schemes.
            </p>
          </div>
          <ul className="mt-10 grid gap-6 md:grid-cols-3">
            <li>
              <Link
                href="/assistive-technology"
                className="ui-card flex h-full flex-col p-6 no-underline transition-shadow hover:shadow-md"
              >
                <span
                  aria-hidden="true"
                  className="mb-4 flex size-11 items-center justify-center rounded-xl bg-primary-soft text-primary-text"
                >
                  <Icon name="sparkles" size={22} />
                </span>
                <h3 className="text-lg font-bold text-text">Assistive Technology Hub</h3>
                <p className="mt-2 flex-1 text-sm text-muted">
                  Explore 34+ low-tech, non-electronic, digital and advanced assistive
                  solutions across 6 functional categories with verified guides.
                </p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary-text">
                  Explore technologies <Icon name="chevron-right" size={16} />
                </span>
              </Link>
            </li>
            <li>
              <Link
                href="/disability-awareness"
                className="ui-card flex h-full flex-col p-6 no-underline transition-shadow hover:shadow-md"
              >
                <span
                  aria-hidden="true"
                  className="mb-4 flex size-11 items-center justify-center rounded-xl bg-primary-soft text-primary-text"
                >
                  <Icon name="users" size={22} />
                </span>
                <h3 className="text-lg font-bold text-text">
                  Disability Awareness &amp; Inclusion Centre
                </h3>
                <p className="mt-2 flex-1 text-sm text-muted">
                  Learn disability models, RPwD Act 2016&apos;s 21 categories, respectful
                  etiquette, interactive Myths vs Facts, quizzes and checklists.
                </p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary-text">
                  Start learning <Icon name="chevron-right" size={16} />
                </span>
              </Link>
            </li>
            <li>
              <Link
                href="/resources"
                className="ui-card flex h-full flex-col p-6 no-underline transition-shadow hover:shadow-md"
              >
                <span
                  aria-hidden="true"
                  className="mb-4 flex size-11 items-center justify-center rounded-xl bg-primary-soft text-primary-text"
                >
                  <Icon name="shield" size={22} />
                </span>
                <h3 className="text-lg font-bold text-text">
                  Government Support &amp; Resources
                </h3>
                <p className="mt-2 flex-1 text-sm text-muted">
                  Verified links and eligibility overviews for DEPwD, ADIP/ARJUN,
                  UDID, ALIMCO, Sugamya Bharat, ISLRTC, WHO and WCAG 2.2.
                </p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary-text">
                  View official resources <Icon name="chevron-right" size={16} />
                </span>
              </Link>
            </li>
          </ul>
        </div>
      </section>

      {/* -------------------------- How it works ------------------------- */}
      <section className="border-y border-border bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="text-center text-3xl font-bold tracking-tight">How it works</h2>
          <ol className="mt-10 grid gap-8 md:grid-cols-3">
            {HOW_IT_WORKS.map((item) => (
              <li key={item.step} className="flex flex-col items-center text-center">
                <span
                  aria-hidden="true"
                  className="mb-4 flex size-12 items-center justify-center rounded-full bg-primary text-on-primary"
                >
                  <Icon name={item.icon} size={24} />
                </span>
                <h3 className="text-lg font-bold">
                  {item.step}. {item.title}
                </h3>
                <p className="mt-2 max-w-xs text-sm text-muted">{item.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ----------------------- Accessibility tools ---------------------- */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight">
            Accessibility isn&apos;t a feature — it&apos;s the foundation
          </h2>
          <p className="mt-3 text-muted">
            The interface itself follows WCAG 2.2 AA as its design target,
            with controls you can adjust at any time.
          </p>
        </div>
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {ACCESSIBILITY_FEATURES.map((feature) => (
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

      {/* ----------------------------- CTA ------------------------------- */}
      <section className="border-t border-border bg-primary-soft">
        <div className="mx-auto max-w-3xl px-4 py-14 text-center sm:px-6">
          <h2 className="text-3xl font-bold tracking-tight">
            Ready to bridge the gap?
          </h2>
          <p className="mt-3 text-muted">
            Create an account and complete the 2-minute accessibility setup to
            personalise your experience.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/register" className="ui-btn ui-btn-primary ui-btn-lg">
              Get started free
            </Link>
            <Link href="/about" className="ui-btn ui-btn-secondary ui-btn-lg">
              Learn about us
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
