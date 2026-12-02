import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { AwarenessCentreView } from "@/components/knowledge/awareness-centre-view";

export const metadata: Metadata = {
  title: "Disability Awareness & Inclusion Centre",
  description:
    "Learn about disability models, India's RPwD Act 2016, respectful etiquette, everyday accessibility, Myths vs Facts, quizzes and inclusion checklists.",
};

export default function DisabilityAwarenessPage() {
  return (
    <>
      <section className="border-b border-border bg-gradient-to-b from-primary-soft to-bg">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
          <div className="max-w-3xl">
            <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-1.5 text-sm font-semibold text-primary-text">
              <Icon name="users" size={16} />
              Disability Awareness &amp; Inclusion Centre
            </p>
            <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              Disability Does Not Define a Person. Barriers Should Not Define Their Opportunities.
            </h1>
            <p className="mt-4 text-lg text-muted">
              An evidence-grounded educational hub to build public understanding of disability,
              challenge misconceptions, encourage respectful communication, and remove everyday
              environmental and digital barriers.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href="#awareness-articles-heading" className="ui-btn ui-btn-primary">
                Read inclusion guides
              </a>
              <a href="#myths-heading" className="ui-btn ui-btn-secondary">
                Myths vs Facts
              </a>
              <a href="#quiz-heading" className="ui-btn ui-btn-secondary">
                Take awareness quiz
              </a>
              <Link href="/assistive-technology" className="ui-btn ui-btn-ghost">
                Assistive Tech Hub
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <AwarenessCentreView />
      </div>
    </>
  );
}
