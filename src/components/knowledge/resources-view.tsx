"use client";

import { useEffect, useMemo, useState } from "react";
import { Icon } from "@/components/icons";
import { ContentFeedbackForm } from "@/components/knowledge/verification-banner";
import { Badge, Card, CardTitle, EmptyState, LoadingState } from "@/components/ui/card";
import api from "@/lib/api/client";
import type { GovernmentResource } from "@/lib/types";

export function ResourcesView() {
  const [resources, setResources] = useState<GovernmentResource[]>([]);
  const [loading, setLoading] = useState(true);
  const [scope, setScope] = useState("all");
  const [kind, setKind] = useState("all");
  const [query, setQuery] = useState("");

  useEffect(() => {
    let active = true;
    api.knowledge
      .listResources()
      .then((res) => {
        if (active) setResources(res);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return resources.filter((r) => {
      if (scope === "india" && !r.geographicScope.toLowerCase().includes("india")) return false;
      if (scope === "global" && !r.geographicScope.toLowerCase().includes("global")) return false;
      if (kind !== "all" && r.resourceKind !== kind) return false;
      if (q) {
        const hay = [r.name, r.shortName, r.organisation, r.whatItIs, r.purpose, r.eligibility]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [resources, scope, kind, query]);

  return (
    <div className="flex flex-col gap-8">
      <div
        role="note"
        className="rounded-xl border border-warning-text bg-warning-soft p-4 text-sm text-text"
      >
        <strong>Verification &amp; Legal Disclaimer:</strong> Government schemes, income ceilings,
        required documents and office notifications can change. Always verify latest official
        circulars directly on the linked <code>.gov.in</code> / <code>.nic.in</code> portals
        before submitting an application. This directory provides general public education, not
        formal legal advice.
      </div>

      <Card>
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label htmlFor="res-search" className="ui-label">
              Search schemes, acts or portals
            </label>
            <input
              id="res-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g., ADIP, UDID, ALIMCO, RPwD, WCAG…"
              className="ui-input"
            />
          </div>
          <div>
            <label htmlFor="res-scope" className="ui-label">
              Geographic scope
            </label>
            <select
              id="res-scope"
              value={scope}
              onChange={(e) => setScope(e.target.value)}
              className="ui-select"
            >
              <option value="all">All (India &amp; Global)</option>
              <option value="india">India (National &amp; Schemes)</option>
              <option value="global">Global Standards &amp; WHO</option>
            </select>
          </div>
          <div>
            <label htmlFor="res-kind" className="ui-label">
              Resource type
            </label>
            <select
              id="res-kind"
              value={kind}
              onChange={(e) => setKind(e.target.value)}
              className="ui-select"
            >
              <option value="all">All types</option>
              <option value="law">Legislation</option>
              <option value="scheme">Support Scheme</option>
              <option value="portal">Official Portal</option>
              <option value="institution">National Institute / PSU</option>
              <option value="campaign">National Campaign</option>
              <option value="international-guideline">Global Report / Standard</option>
            </select>
          </div>
        </div>
        <p aria-live="polite" className="mt-3 text-sm text-muted">
          Showing {filtered.length} verified resources.
        </p>
      </Card>

      {loading ? (
        <LoadingState label="Loading verified government and institutional resources…" />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon="shield"
          title="No resources match these filters"
          description="Clear the search box or switch the scope filter to view all India and global resources."
          action={
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setScope("all");
                setKind("all");
              }}
              className="ui-btn ui-btn-secondary"
            >
              Reset filters
            </button>
          }
        />
      ) : (
        <div className="flex flex-col gap-5">
          {filtered.map((res) => (
            <Card key={res.id}>
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
                <div>
                  <div className="mb-2 flex flex-wrap gap-2">
                    <Badge tone="info">{res.resourceKind}</Badge>
                    <Badge tone="neutral">{res.geographicScope}</Badge>
                    <Badge tone="success">Verified {res.lastVerifiedDate}</Badge>
                  </div>
                  <CardTitle as="h2" className="text-xl">
                    {res.name}
                  </CardTitle>
                  <p className="mt-1 text-sm font-medium text-muted">{res.organisation}</p>
                </div>
                <a
                  href={res.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ui-btn ui-btn-primary ui-btn-sm"
                >
                  Official website
                  <Icon name="external-link" size={15} />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </div>

              <dl className="mt-4 grid gap-4 text-sm md:grid-cols-2">
                <div>
                  <dt className="font-bold text-text">What it is</dt>
                  <dd className="mt-1 text-muted">{res.whatItIs}</dd>
                </div>
                <div>
                  <dt className="font-bold text-text">Purpose</dt>
                  <dd className="mt-1 text-muted">{res.purpose}</dd>
                </div>
                {res.eligibility ? (
                  <div>
                    <dt className="font-bold text-text">Eligibility (verify latest notice)</dt>
                    <dd className="mt-1 text-muted">{res.eligibility}</dd>
                  </div>
                ) : null}
                {res.applicationProcess ? (
                  <div>
                    <dt className="font-bold text-text">How to apply / access</dt>
                    <dd className="mt-1 text-muted">{res.applicationProcess}</dd>
                  </div>
                ) : null}
              </dl>

              {res.requiredDocuments.length > 0 ? (
                <div className="mt-4 rounded-lg border border-border bg-surface-2 p-3 text-sm">
                  <p className="font-bold text-text">Officially specified documents (verify on portal)</p>
                  <ul className="mt-1.5 list-disc space-y-1 pl-5 text-xs text-text">
                    {res.requiredDocuments.map((doc) => (
                      <li key={doc}>{doc}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </Card>
          ))}
        </div>
      )}

      <ContentFeedbackForm entityType="resource" entitySlug="india-and-global-resources" />
    </div>
  );
}
