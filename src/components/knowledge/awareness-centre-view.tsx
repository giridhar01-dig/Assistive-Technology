"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "@/components/icons";
import {
  AccessibilityChecklistSection,
  AwarenessQuizSection,
  MythsVsFactsSection,
} from "@/components/knowledge/awareness-interactive-widgets";
import { ContentFeedbackForm } from "@/components/knowledge/verification-banner";
import { Badge, Card, CardTitle, LoadingState } from "@/components/ui/card";
import api from "@/lib/api/client";
import type { AwarenessCampaign, EducationalArticle } from "@/lib/types";

export function AwarenessCentreView() {
  const [articles, setArticles] = useState<EducationalArticle[]>([]);
  const [campaigns, setCampaigns] = useState<AwarenessCampaign[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      api.knowledge.listArticles({ section: "disability-awareness" }),
      api.knowledge.listCampaigns(),
    ])
      .then(([arts, cmps]) => {
        if (!active) return;
        setArticles(arts);
        setCampaigns(cmps);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="flex flex-col gap-12">
      {/* ---------------- Why Awareness & Equal Opportunity Matter ---------------- */}
      <section aria-labelledby="why-awareness-heading" className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardTitle as="h2">Why Awareness Matters</CardTitle>
          <p className="mt-2 text-sm text-muted">
            Most exclusion starts with unexamined assumptions—buildings without ramps, documents
            without alt text, or assuming what someone can or cannot do. Understanding shifts focus
            from pity to removing barriers.
          </p>
        </Card>
        <Card>
          <CardTitle as="h2">Equal Opportunities</CardTitle>
          <p className="mt-2 text-sm text-muted">
            Under the UNCRPD and India&apos;s RPwD Act 2016, persons with disabilities hold equal
            rights to inclusive education, employment, healthcare, transport and civic life.
          </p>
        </Card>
        <Card>
          <CardTitle as="h2">Common Everyday Barriers</CardTitle>
          <p className="mt-2 text-sm text-muted">
            Inaccessible steps, missing captions, unlabelled websites, rigid exam formats and
            patronizing attitudes—each can be solved through Universal Design and Reasonable
            Accommodation.
          </p>
        </Card>
      </section>

      {/* ---------------- Educational Articles Grid ---------------- */}
      <section aria-labelledby="awareness-articles-heading">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="awareness-articles-heading" className="text-2xl font-bold tracking-tight">
              Educational Guides: Understanding Disability, Models &amp; Etiquette
            </h2>
            <p className="mt-1 text-sm text-muted">
              Verified guides written in respectful, beginner-friendly language with primary
              sources cited.
            </p>
          </div>
          <Link href="/resources" className="ui-btn ui-btn-secondary ui-btn-sm">
            India Rights &amp; Portals
            <Icon name="arrow-right" size={16} />
          </Link>
        </div>

        {loading ? (
          <LoadingState label="Loading awareness guides…" />
        ) : (
          <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {articles.map((article) => (
              <li key={article.id}>
                <Link
                  href={`/disability-awareness/${article.slug}`}
                  className="ui-card flex h-full flex-col p-5 no-underline transition-shadow hover:shadow-md"
                >
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <Badge tone="info">{article.topicCategory}</Badge>
                    <Badge tone="success">Verified {article.lastVerifiedDate}</Badge>
                  </div>
                  <h3 className="text-lg font-bold text-text">{article.title}</h3>
                  <p className="mt-2 flex-1 text-sm text-muted">{article.summary}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary-text">
                    Read full guide <Icon name="chevron-right" size={16} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* ---------------- Interactive Myths vs Facts ---------------- */}
      <MythsVsFactsSection />

      {/* ---------------- Interactive Quiz ---------------- */}
      <AwarenessQuizSection />

      {/* ---------------- Interactive Checklist & Challenges ---------------- */}
      <AccessibilityChecklistSection />

      {/* ---------------- Campaigns & Observances ---------------- */}
      <section aria-labelledby="campaigns-heading" className="border-t border-border pt-10">
        <div className="mb-5">
          <h2 id="campaigns-heading" className="text-2xl font-bold tracking-tight">
            Awareness Campaigns &amp; Observances
          </h2>
          <p className="mt-1 text-sm text-muted">
            Dates, organizers and status are verified manually before display. Recurring annual
            observances are labelled clearly rather than assumed active today.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {campaigns.map((cmp) => (
            <Card key={cmp.id} className="flex flex-col justify-between gap-3">
              <div>
                <div className="mb-2 flex flex-wrap gap-1.5">
                  <Badge tone="neutral">{cmp.observanceType}</Badge>
                  <Badge tone={cmp.isVerifiedActive ? "success" : "warning"}>
                    {cmp.isVerifiedActive ? "Verified ongoing" : "Verify current date"}
                  </Badge>
                </div>
                <h3 className="text-lg font-bold text-text">{cmp.title}</h3>
                <p className="mt-1 text-xs font-semibold text-muted">
                  {cmp.organiser} · {cmp.dateWindow}
                </p>
                <p className="mt-2 text-sm text-text">{cmp.summary}</p>
                {cmp.howToParticipate ? (
                  <p className="mt-2 text-xs text-muted">{cmp.howToParticipate}</p>
                ) : null}
              </div>
              <div className="border-t border-border pt-3 text-xs">
                <p className="text-muted">Last verified: {cmp.lastVerifiedDate}</p>
                {cmp.officialUrl ? (
                  <a
                    href={cmp.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex items-center gap-1 font-semibold text-primary-text hover:underline"
                  >
                    Official portal
                    <Icon name="external-link" size={13} />
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                ) : null}
              </div>
            </Card>
          ))}
        </div>
      </section>

      <ContentFeedbackForm entityType="general" entitySlug="disability-awareness" />
    </div>
  );
}
