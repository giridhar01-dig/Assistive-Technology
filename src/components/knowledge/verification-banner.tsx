"use client";

import { useState, type FormEvent } from "react";
import { Icon } from "@/components/icons";
import { Badge, Card, CardTitle } from "@/components/ui/card";
import { useToast } from "@/contexts/toast-context";
import api, { ApiFailure } from "@/lib/api/client";
import type { ContentFeedback, ResearchReference } from "@/lib/types";

export function VerificationCard({
  lastVerifiedDate,
  nextReviewDate,
  reviewedBy,
  references,
  disclaimer,
}: {
  lastVerifiedDate: string;
  nextReviewDate: string;
  reviewedBy: string;
  references: ResearchReference[];
  disclaimer?: string;
}) {
  return (
    <Card className="border-primary/30 bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Icon name="shield" size={20} className="text-primary-text" />
          <CardTitle as="h2">Sources &amp; Verification</CardTitle>
        </div>
        <Badge tone="success">Verified {lastVerifiedDate}</Badge>
      </div>
      <p className="mt-2 text-sm text-muted">
        Reviewed by <strong className="text-text">{reviewedBy || "Editorial Team"}</strong>.
        Next scheduled review: <strong className="text-text">{nextReviewDate}</strong>.
      </p>
      {disclaimer ? (
        <p className="mt-2 rounded-lg border border-border bg-surface-2 p-3 text-xs text-text">
          {disclaimer}
        </p>
      ) : null}
      {references.length > 0 ? (
        <div className="mt-4">
          <h3 className="text-sm font-bold text-text">Authoritative References</h3>
          <ul className="mt-2 flex flex-col gap-2">
            {references.map((ref) => (
              <li
                key={ref.id}
                className="rounded-lg border border-border bg-bg p-3 text-sm"
              >
                <a
                  href={ref.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-semibold text-primary-text hover:underline"
                >
                  {ref.title}
                  <Icon name="external-link" size={14} />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
                <p className="mt-0.5 text-xs text-muted">
                  {ref.publishingOrganisation}
                  {ref.publicationDate ? ` · Published ${ref.publicationDate}` : ""} · Verified{" "}
                  {ref.lastVerifiedDate}
                </p>
                {ref.notes ? <p className="mt-1 text-xs text-muted">{ref.notes}</p> : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </Card>
  );
}

export function ContentFeedbackForm({
  entityType,
  entitySlug,
}: {
  entityType: ContentFeedback["entityType"];
  entitySlug: string;
}) {
  const toast = useToast();
  const [category, setCategory] =
    useState<ContentFeedback["feedbackCategory"]>("accuracy");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (message.trim().length < 5) {
      setError("Please enter at least 5 characters explaining your feedback.");
      return;
    }
    setSubmitting(true);
    try {
      await api.knowledge.submitFeedback({
        entityType,
        entitySlug,
        feedbackCategory: category,
        message: message.trim(),
      });
      setSubmitted(true);
      setMessage("");
      toast.success("Thank you! Your feedback was queued for editorial review.");
    } catch (err) {
      const msg =
        err instanceof ApiFailure ? err.message : "Could not send feedback right now.";
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card>
      <CardTitle as="h2">Suggest a correction or improvement</CardTitle>
      <p className="mt-1 text-sm text-muted">
        Spot an outdated government link, missing accessibility detail or unclear explanation?
        Let our editors know (no personal data required).
      </p>
      {submitted ? (
        <div
          role="status"
          className="mt-4 rounded-lg border border-success-text bg-success-soft p-3 text-sm text-success-text"
        >
          Feedback recorded for editorial moderation. Thank you for helping keep AccessBridge
          accurate and inclusive.
        </div>
      ) : null}
      <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3" noValidate>
        <div>
          <label htmlFor={`fb-cat-${entitySlug}`} className="ui-label">
            Feedback type
          </label>
          <select
            id={`fb-cat-${entitySlug}`}
            value={category}
            onChange={(e) =>
              setCategory(e.target.value as ContentFeedback["feedbackCategory"])
            }
            className="ui-select"
          >
            <option value="accuracy">Factual accuracy / verification</option>
            <option value="outdated-link">Outdated link or scheme notice</option>
            <option value="accessibility">Page accessibility issue</option>
            <option value="clarity">Clarity / plain language</option>
            <option value="suggestion">Suggest additional resource</option>
          </select>
        </div>
        <div>
          <label htmlFor={`fb-msg-${entitySlug}`} className="ui-label">
            Details
          </label>
          <textarea
            id={`fb-msg-${entitySlug}`}
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `fb-err-${entitySlug}` : undefined}
            placeholder="Share what should be updated or checked…"
            className="ui-textarea"
          />
          {error ? (
            <p id={`fb-err-${entitySlug}`} className="mt-1 text-sm font-medium text-danger-text">
              {error}
            </p>
          ) : null}
        </div>
        <div>
          <button
            type="submit"
            disabled={submitting}
            className="ui-btn ui-btn-secondary"
          >
            {submitting ? "Sending…" : "Submit feedback"}
          </button>
        </div>
      </form>
    </Card>
  );
}

export function TechDiagram({
  kind,
  alt,
  caption,
  title,
}: {
  kind: string;
  alt: string;
  caption: string;
  title: string;
}) {
  const steps =
    kind === "screen-reader-flow"
      ? ["Semantic UI & Labels", "Accessibility Tree", "Speech / Braille Output"]
      : kind === "magnification-lens"
        ? ["Standard Layout", "Zoom & High Contrast", "Clear Enlarged View"]
        : kind === "braille-cell"
          ? ["Digital Text", "Braille Translation", "Raised Tactile Pins"]
          : kind === "hearing-aid-path"
            ? ["Microphone Pickup", "Digital Frequency Shaping", "Tailored Sound Output"]
            : kind === "cane-sensing"
              ? ["Tactile Ground Sweep", "Surface & Drop-Off Cue", "Optional Ultrasonic Alert"]
              : kind === "aac-spectrum"
                ? ["Unaided (Gestures)", "Low-Tech Boards", "Digital / SGD / Eye-Gaze"]
                : ["User Input / Need", "Assistive Adaptation", "Independent Participation"];

  return (
    <figure className="rounded-xl border border-border bg-surface p-5">
      <svg
        role="img"
        aria-label={alt}
        viewBox="0 0 660 130"
        className="h-auto w-full"
      >
        <title>{title} explanatory flow diagram</title>
        <desc>{alt}</desc>
        {steps.map((label, idx) => {
          const x = 10 + idx * 225;
          return (
            <g key={label}>
              <rect
                x={x}
                y={22}
                width={190}
                height={76}
                rx={12}
                fill="var(--surface-2)"
                stroke="var(--primary)"
                strokeWidth={2}
              />
              <text
                x={x + 95}
                y={46}
                textAnchor="middle"
                fill="var(--primary-text)"
                fontSize="12"
                fontWeight="700"
              >
                STEP {idx + 1}
              </text>
              <text
                x={x + 95}
                y={72}
                textAnchor="middle"
                fill="var(--text)"
                fontSize="13"
                fontWeight="600"
              >
                {label}
              </text>
              {idx < steps.length - 1 ? (
                <path
                  d={`M ${x + 195} 60 L ${x + 220} 60 M ${x + 213} 53 L ${x + 220} 60 L ${x + 213} 67`}
                  stroke="var(--primary)"
                  strokeWidth={2.5}
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ) : null}
            </g>
          );
        })}
      </svg>
      <figcaption className="mt-2 text-center text-xs text-muted">{caption}</figcaption>
    </figure>
  );
}
