"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ContentFeedbackForm, VerificationCard } from "@/components/knowledge/verification-banner";
import { Badge, Card, ErrorState, LoadingState } from "@/components/ui/card";
import api, { ApiFailure } from "@/lib/api/client";
import type { EducationalArticle, ResearchReference } from "@/lib/types";

export function ArticleDetailView({ slug }: { slug: string }) {
  const [article, setArticle] = useState<EducationalArticle | null>(null);
  const [references, setReferences] = useState<ResearchReference[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api.knowledge
      .getArticle(slug)
      .then((res) => {
        if (!active) return;
        setArticle(res.article);
        setReferences(res.references);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof ApiFailure ? err.message : "Educational article could not be loaded."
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
        <LoadingState label="Loading educational article…" />
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <ErrorState
          title="Article not found"
          message={error || "We could not find a published article for this URL."}
        />
        <div className="mt-6">
          <Link href="/disability-awareness" className="ui-btn ui-btn-secondary">
            Back to Disability Awareness Centre
          </Link>
        </div>
      </div>
    );
  }

  const backHref =
    article.section === "assistive-technology"
      ? "/assistive-technology"
      : "/disability-awareness";
  const backLabel =
    article.section === "assistive-technology"
      ? "Assistive Technology Hub"
      : "Disability Awareness & Inclusion Centre";

  return (
    <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted">
        <Link href={backHref} className="font-semibold text-primary-text hover:underline">
          {backLabel}
        </Link>{" "}
        <span aria-hidden="true">/</span>{" "}
        <span className="text-text">{article.title}</span>
      </nav>

      <header className="border-b border-border pb-6">
        <div className="mb-3 flex flex-wrap gap-2">
          <Badge tone="info">{article.topicCategory}</Badge>
          <Badge tone="success">Verified {article.lastVerifiedDate}</Badge>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
          {article.title}
        </h1>
        <p className="mt-3 text-lg text-muted">{article.summary}</p>
      </header>

      <div className="mt-8 flex flex-col gap-6">
        {article.bodySections.map((sec) => (
          <Card key={sec.heading}>
            <h2 className="text-xl font-bold text-text">{sec.heading}</h2>
            <div className="mt-3 space-y-3 text-sm leading-relaxed text-text">
              {sec.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            {sec.bullets && sec.bullets.length > 0 ? (
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-text">
                {sec.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            ) : null}
            {sec.callout ? (
              <div className="mt-4 rounded-lg border border-info-text bg-info-soft p-4 text-sm">
                <p className="font-bold text-info-text">{sec.callout.title}</p>
                <p className="mt-1 text-text">{sec.callout.body}</p>
              </div>
            ) : null}
          </Card>
        ))}

        <Card className="bg-surface-2">
          <h2 className="text-lg font-bold text-text">Key Takeaways</h2>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-text">
            {article.keyTakeaways.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </Card>

        <VerificationCard
          lastVerifiedDate={article.lastVerifiedDate}
          nextReviewDate={article.nextReviewDate}
          reviewedBy={article.reviewedBy}
          references={references}
          disclaimer="General educational material only — not formal legal, medical or clinical advice."
        />

        <ContentFeedbackForm entityType="article" entitySlug={article.slug} />
      </div>
    </article>
  );
}
