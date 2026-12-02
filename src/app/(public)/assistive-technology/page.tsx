import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { AtHubBrowser } from "@/components/knowledge/at-hub-browser";

export const metadata: Metadata = {
  title: "Assistive Technology Hub",
  description:
    "Explore low-tech, non-electronic, digital and advanced assistive technologies across six functional categories, plus verified support schemes in India.",
};

export default function AssistiveTechnologyHubPage() {
  return (
    <>
      <section className="border-b border-border bg-gradient-to-b from-primary-soft to-bg">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
          <div className="max-w-3xl">
            <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-1.5 text-sm font-semibold text-primary-text">
              <Icon name="sparkles" size={16} />
              Assistive Technology Hub
            </p>
            <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              Technology for Independence. Accessibility for Everyone.
            </h1>
            <p className="mt-4 text-lg text-muted">
              Assistive technology includes everyday non-electronic aids, free digital software,
              and specialized devices that support vision, hearing, mobility, communication,
              learning and daily living. Learn how each tool works, who it helps, its real
              limitations, and how to access support in India.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href="#at-explorer-heading" className="ui-btn ui-btn-primary">
                Browse all technologies
              </a>
              <Link href="/resources" className="ui-btn ui-btn-secondary">
                India Support &amp; ADIP Schemes
              </Link>
              <Link href="/disability-awareness" className="ui-btn ui-btn-ghost">
                Disability Awareness Centre
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <AtHubBrowser />
      </div>
    </>
  );
}
