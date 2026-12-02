"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "@/components/icons";
import {
  ContentFeedbackForm,
  TechDiagram,
  VerificationCard,
} from "@/components/knowledge/verification-banner";
import { Badge, Card, CardTitle, ErrorState, LoadingState } from "@/components/ui/card";
import api, { ApiFailure } from "@/lib/api/client";
import type { AssistiveTechnology, ResearchReference } from "@/lib/types";

export function TechnologyDetailView({ slug }: { slug: string }) {
  const [tech, setTech] = useState<AssistiveTechnology | null>(null);
  const [references, setReferences] = useState<ResearchReference[]>([]);
  const [related, setRelated] = useState<AssistiveTechnology[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api.knowledge
      .getTechnology(slug)
      .then((res) => {
        if (!active) return;
        setTech(res.technology);
        setReferences(res.references);
        setRelated(res.related);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof ApiFailure
            ? err.message
            : "This assistive technology guide could not be loaded."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <LoadingState label="Loading assistive technology guide…" />
      </div>
    );
  }

  if (error || !tech) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <ErrorState
          title="Assistive technology not found"
          message={error || "We could not find a published guide for this slug."}
        />
        <div className="mt-6">
          <Link href="/assistive-technology" className="ui-btn ui-btn-secondary">
            Back to Assistive Technology Hub
          </Link>
        </div>
      </div>
    );
  }

  return (
    <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted">
        <Link href="/assistive-technology" className="font-semibold text-primary-text hover:underline">
          Assistive Technology Hub
        </Link>{" "}
        <span aria-hidden="true">/</span>{" "}
        <span className="text-text">{tech.name}</span>
      </nav>

      {/* 1. Name, 2. Introduction & definition, 3. Category */}
      <header className="border-b border-border pb-6">
        <div className="mb-3 flex flex-wrap gap-2">
          <Badge tone="info">{tech.techType}</Badge>
          {tech.categories.map((cat) => (
            <Badge key={cat} tone="neutral">
              Category: {cat}
            </Badge>
          ))}
          <Badge tone="success">Verified {tech.lastVerifiedDate}</Badge>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
          {tech.name}
        </h1>
        <p className="mt-3 text-lg text-muted">{tech.shortDefinition}</p>
        <p className="mt-4 rounded-lg border border-warning-text bg-warning-soft p-3 text-sm text-text">
          <strong>Individual needs differ:</strong> No single product suits every person with a
          particular disability. Use this guide alongside qualified clinical assessment and
          personal trials where applicable.
        </p>
      </header>

      {/* Explanatory Diagram / Illustration */}
      <div className="my-8">
        <TechDiagram
          kind={tech.diagramKind}
          alt={tech.mediaAlt || `${tech.name} explanatory diagram`}
          caption={tech.mediaCaption || `How ${tech.name} supports daily tasks`}
          title={tech.name}
        />
      </div>

      <div className="flex flex-col gap-6">
        {/* 4. What it does & 5. How it works */}
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardTitle as="h2">What it does</CardTitle>
            <p className="mt-2 text-sm leading-relaxed text-text">{tech.whatItDoes}</p>
          </Card>
          <Card>
            <CardTitle as="h2">How it works</CardTitle>
            <p className="mt-2 text-sm leading-relaxed text-text">{tech.howItWorks}</p>
          </Card>
        </div>

        {/* 6. Functional needs & 7. Who might find it useful */}
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardTitle as="h2">Functional needs it may support</CardTitle>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-text">
              {tech.functionalNeeds.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Card>
          <Card>
            <CardTitle as="h2">Who might find it useful</CardTitle>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-text">
              {tech.whoFindsUseful.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Card>
        </div>

        {/* 8. Main features & 9. Practical benefits */}
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardTitle as="h2">Main features</CardTitle>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-text">
              {tech.mainFeatures.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Card>
          <Card>
            <CardTitle as="h2">Practical benefits</CardTitle>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-text">
              {tech.practicalBenefits.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Card>
        </div>

        {/* 10. Limitations & 11. Available types and variations */}
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardTitle as="h2">Limitations &amp; challenges</CardTitle>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-text">
              {tech.limitations.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Card>
          <Card>
            <CardTitle as="h2">Available types &amp; variations</CardTitle>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-text">
              {tech.typesAndVariations.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Card>
        </div>

        {/* 12. Training/fitting/maintenance & 13. Compatibility */}
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardTitle as="h2">Training, fitting &amp; maintenance</CardTitle>
            <p className="mt-2 text-sm leading-relaxed text-text">{tech.trainingMaintenance}</p>
          </Card>
          <Card>
            <CardTitle as="h2">Compatibility requirements</CardTitle>
            <p className="mt-2 text-sm leading-relaxed text-text">
              {tech.compatibility || "No special technical compatibility required."}
            </p>
          </Card>
        </div>

        {/* 14. Access and affordability & 15. Questions to ask */}
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardTitle as="h2">Access &amp; affordability considerations</CardTitle>
            <p className="mt-2 text-sm leading-relaxed text-text">{tech.accessAffordability}</p>
            {tech.availabilityNote ? (
              <p className="mt-2 text-xs text-muted">Availability: {tech.availabilityNote}</p>
            ) : null}
            <p className="mt-3">
              <Link href="/resources" className="text-sm font-semibold text-primary-text underline">
                Check India schemes (ADIP / UDID / ALIMCO)
              </Link>
            </p>
          </Card>
          <Card>
            <CardTitle as="h2">Questions to ask before choosing</CardTitle>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-text">
              {tech.questionsToAsk.map((q) => (
                <li key={q}>{q}</li>
              ))}
            </ul>
          </Card>
        </div>

        {/* 16. Related technologies */}
        {related.length > 0 ? (
          <Card>
            <CardTitle as="h2">Related assistive technologies</CardTitle>
            <ul className="mt-3 grid gap-3 sm:grid-cols-3">
              {related.map((rel) => (
                <li key={rel.id}>
                  <Link
                    href={`/assistive-technology/${rel.slug}`}
                    className="flex h-full flex-col rounded-lg border border-border bg-bg p-3 no-underline hover:bg-surface-2"
                  >
                    <span className="font-bold text-text">{rel.name}</span>
                    <span className="mt-1 text-xs text-muted">{rel.shortDefinition}</span>
                    <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-primary-text">
                      View guide <Icon name="chevron-right" size={14} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        ) : null}

        {/* 17. Reliable references and further reading */}
        <VerificationCard
          lastVerifiedDate={tech.lastVerifiedDate}
          nextReviewDate={tech.nextReviewDate}
          reviewedBy={tech.reviewedBy}
          references={references}
          disclaimer="Educational overview only — not an individualized medical prescription or guaranteed price quote."
        />

        {/* Visitor feedback */}
        <ContentFeedbackForm entityType="technology" entitySlug={tech.slug} />
      </div>
    </article>
  );
}
