"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Icon } from "@/components/icons";
import { Badge, Card, CardDescription, CardTitle, EmptyState, LoadingState } from "@/components/ui/card";
import api from "@/lib/api/client";
import { HUB_FAQS } from "@/lib/knowledge/awareness-interactive";
import type {
  AssistiveTechnology,
  CostTier,
  EducationalArticle,
  KnowledgeCategory,
  TechType,
} from "@/lib/types";
import { cn } from "@/lib/utils/cn";

const TECH_TYPE_LABELS: Record<TechType, string> = {
  "non-electronic": "Non-electronic",
  "low-tech": "Low-tech",
  digital: "Digital",
  advanced: "Advanced",
};

const COST_TIER_LABELS: Record<CostTier, string> = {
  "free-or-open": "Free / Open-source",
  "low-cost": "Low-cost",
  moderate: "Moderate",
  "high-cost-or-funded": "High-cost / Funded schemes",
  "varies-unverified": "Varies (check local source)",
};

const SUGGESTED_SEARCHES = ["Braille", "Wheelchair", "Captions", "AAC", "OCR", "Reminders"];

const INTENDED_FUNCTION_OPTIONS: { value: string; label: string; keywords: string[] }[] = [
  { value: "all", label: "All intended functions", keywords: [] },
  {
    value: "reading",
    label: "Reading, Braille & Visual Access",
    keywords: ["read", "braille", "magnif", "ocr", "visual", "cane", "screen"],
  },
  {
    value: "hearing",
    label: "Hearing, Captions & Sign Language",
    keywords: ["hear", "caption", "sign language", "transcrib", "alert", "listen"],
  },
  {
    value: "mobility",
    label: "Mobility, Seating & Physical Access",
    keywords: ["wheelchair", "walk", "ramp", "prosthe", "ortho", "mobil", "posture"],
  },
  {
    value: "speech",
    label: "Speech, AAC & Alternative Input",
    keywords: ["aac", "speak", "speech", "switch", "eye", "board", "phrase"],
  },
  {
    value: "learning",
    label: "Memory, Simplification & Study",
    keywords: ["memory", "planner", "schedule", "simplif", "dyslexia", "study", "comprehen"],
  },
  {
    value: "daily",
    label: "Eating, Dressing, Meds & Smart Home",
    keywords: ["eat", "dress", "pill", "medication", "smart home", "kitchen", "door"],
  },
];

export function AtHubBrowser({
  initialCategory = "all",
}: {
  initialCategory?: string;
}) {
  const [categories, setCategories] = useState<KnowledgeCategory[]>([]);
  const [technologies, setTechnologies] = useState<AssistiveTechnology[]>([]);
  const [articles, setArticles] = useState<EducationalArticle[]>([]);
  const [loading, setLoading] = useState(true);

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(initialCategory);
  const [techType, setTechType] = useState<string>("all");
  const [costTier, setCostTier] = useState<string>("all");
  const [intendedFn, setIntendedFn] = useState<string>("all");

  useEffect(() => {
    let active = true;
    Promise.all([
      api.knowledge.listCategories(),
      api.knowledge.listTechnologies(),
      api.knowledge.listArticles({ section: "assistive-technology" }),
    ])
      .then(([cats, techs, arts]) => {
        if (!active) return;
        setCategories(cats);
        setTechnologies(techs);
        setArticles(arts);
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
    const fnOpt = INTENDED_FUNCTION_OPTIONS.find((o) => o.value === intendedFn);
    return technologies.filter((t) => {
      if (
        category !== "all" &&
        t.primaryCategory !== category &&
        !t.categories.includes(category as AssistiveTechnology["primaryCategory"])
      ) {
        return false;
      }
      if (techType !== "all" && t.techType !== techType) return false;
      if (costTier !== "all" && t.costTier !== costTier) return false;
      const hay = [
        t.name,
        t.shortDefinition,
        t.whatItDoes,
        ...t.functionalNeeds,
        ...t.whoFindsUseful,
        ...t.typesAndVariations,
      ]
        .join(" ")
        .toLowerCase();
      if (fnOpt && fnOpt.keywords.length > 0 && !fnOpt.keywords.some((kw) => hay.includes(kw))) {
        return false;
      }
      if (q && !hay.includes(q)) return false;
      return true;
    });
  }, [technologies, query, category, techType, costTier, intendedFn]);

  const featured = useMemo(
    () => technologies.filter((t) => t.featured).slice(0, 6),
    [technologies]
  );

  const categoryName = (id: string) =>
    categories.find((c) => c.id === id)?.name ?? id;

  function resetFilters() {
    setQuery("");
    setCategory("all");
    setTechType("all");
    setCostTier("all");
    setIntendedFn("all");
  }

  return (
    <div className="flex flex-col gap-12">
      {/* ---------------- Search & Filter Explorer ---------------- */}
      <section aria-labelledby="at-explorer-heading">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="at-explorer-heading" className="text-2xl font-bold tracking-tight">
              Explore Assistive Technologies
            </h2>
            <p className="mt-1 text-sm text-muted">
              Filter by functional category, technology level (low-tech to advanced), intended
              function or cost/access profile. One product never fits every person—use these guides
              to ask the right questions.
            </p>
          </div>
          {(query || category !== "all" || techType !== "all" || costTier !== "all" || intendedFn !== "all") && (
            <button type="button" onClick={resetFilters} className="ui-btn ui-btn-secondary ui-btn-sm">
              Clear all filters
            </button>
          )}
        </div>

        {/* Category cards */}
        <div
          role="group"
          aria-label="Filter by functional category"
          className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
        >
          <button
            type="button"
            onClick={() => setCategory("all")}
            aria-pressed={category === "all"}
            className={cn(
              "ui-card flex items-start gap-3 p-4 text-left transition-colors",
              category === "all"
                ? "border-primary bg-primary-soft"
                : "hover:bg-surface-2"
            )}
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary text-on-primary">
              <Icon name="layers" size={20} />
            </span>
            <span>
              <span className="block font-bold text-text">All Functional Categories</span>
              <span className="mt-0.5 block text-xs text-muted">
                Browse all {technologies.length} assistive technologies across all needs
              </span>
            </span>
          </button>
          {categories.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                aria-pressed={active}
                className={cn(
                  "ui-card flex items-start gap-3 p-4 text-left transition-colors",
                  active ? "border-primary bg-primary-soft" : "hover:bg-surface-2"
                )}
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary-text">
                  <Icon name={cat.icon} size={20} />
                </span>
                <span>
                  <span className="block font-bold text-text">{cat.name}</span>
                  <span className="mt-0.5 block text-xs text-muted">{cat.description}</span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Search & secondary filters */}
        <Card className="mb-6">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div>
              <label htmlFor="at-search" className="ui-label">
                Search by name or keyword
              </label>
              <div className="relative">
                <input
                  id="at-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="e.g., Braille, wheelchair, captions…"
                  className="ui-input pl-10"
                />
                <Icon
                  name="search"
                  size={18}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                />
              </div>
            </div>
            <div>
              <label htmlFor="at-fn-filter" className="ui-label">
                Intended function
              </label>
              <select
                id="at-fn-filter"
                value={intendedFn}
                onChange={(e) => setIntendedFn(e.target.value)}
                className="ui-select"
              >
                {INTENDED_FUNCTION_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="at-type-filter" className="ui-label">
                Technology type
              </label>
              <select
                id="at-type-filter"
                value={techType}
                onChange={(e) => setTechType(e.target.value)}
                className="ui-select"
              >
                <option value="all">All types (non-electronic to advanced)</option>
                <option value="non-electronic">Non-electronic</option>
                <option value="low-tech">Low-tech</option>
                <option value="digital">Digital / Software</option>
                <option value="advanced">Advanced / Specialized</option>
              </select>
            </div>
            <div>
              <label htmlFor="at-cost-filter" className="ui-label">
                Verified cost / access profile
              </label>
              <select
                id="at-cost-filter"
                value={costTier}
                onChange={(e) => setCostTier(e.target.value)}
                className="ui-select"
              >
                <option value="all">All access profiles</option>
                <option value="free-or-open">Free / Open-source</option>
                <option value="low-cost">Low-cost</option>
                <option value="moderate">Moderate</option>
                <option value="high-cost-or-funded">High-cost / Funded schemes</option>
              </select>
            </div>
          </div>

          <p aria-live="polite" className="mt-3 text-sm font-medium text-muted">
            {loading
              ? "Loading assistive technology directory…"
              : `Showing ${filtered.length} of ${technologies.length} verified assistive technologies.`}
          </p>
        </Card>

        {loading ? (
          <LoadingState label="Loading assistive technologies…" />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon="search"
            title="No matching assistive technologies found"
            description="Try a broader keyword or clear one of your filters. You can also try one of these common topics:"
            action={
              <div className="flex flex-wrap justify-center gap-2">
                {SUGGESTED_SEARCHES.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => {
                      resetFilters();
                      setQuery(term);
                    }}
                    className="ui-btn ui-btn-secondary ui-btn-sm"
                  >
                    {term}
                  </button>
                ))}
                <button type="button" onClick={resetFilters} className="ui-btn ui-btn-primary ui-btn-sm">
                  Show all technologies
                </button>
              </div>
            }
          />
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((tech) => (
              <li key={tech.id}>
                <Link
                  href={`/assistive-technology/${tech.slug}`}
                  className="ui-card flex h-full flex-col p-5 no-underline transition-shadow hover:shadow-md"
                >
                  <div className="mb-2 flex flex-wrap items-center gap-1.5">
                    <Badge tone="info">{TECH_TYPE_LABELS[tech.techType]}</Badge>
                    <Badge tone="neutral">{COST_TIER_LABELS[tech.costTier]}</Badge>
                  </div>
                  <h3 className="text-lg font-bold text-text">{tech.name}</h3>
                  <p className="mt-1.5 flex-1 text-sm text-muted">{tech.shortDefinition}</p>
                  <p className="mt-3 text-xs font-medium text-muted">
                    Categories:{" "}
                    {tech.categories.map((c) => categoryName(c)).join(" · ")}
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary-text">
                    Read 17-point guide <Icon name="chevron-right" size={16} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* ---------------- Featured Assistive Technologies ---------------- */}
      {featured.length > 0 && (
        <section aria-labelledby="at-featured-heading" className="border-t border-border pt-10">
          <h2 id="at-featured-heading" className="text-2xl font-bold tracking-tight">
            Featured Everyday &amp; High-Impact Technologies
          </h2>
          <p className="mt-1 text-sm text-muted">
            Examples spanning non-electronic mobility tools, free digital software and tactile
            hardware.
          </p>
          <ul className="mt-5 grid gap-4 md:grid-cols-3">
            {featured.map((tech) => (
              <li key={tech.id}>
                <Link
                  href={`/assistive-technology/${tech.slug}`}
                  className="ui-card flex h-full flex-col p-5 no-underline transition-shadow hover:shadow-md"
                >
                  <span className="text-xs font-bold uppercase tracking-wide text-primary-text">
                    {categoryName(tech.primaryCategory)}
                  </span>
                  <h3 className="mt-1 text-lg font-bold text-text">{tech.name}</h3>
                  <p className="mt-1.5 flex-1 text-sm text-muted">{tech.whatItDoes}</p>
                  <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary-text">
                    Explore guide <Icon name="arrow-right" size={15} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* ---------------- Beginner Educational Articles ---------------- */}
      {articles.length > 0 && (
        <section aria-labelledby="at-articles-heading" className="border-t border-border pt-10">
          <h2 id="at-articles-heading" className="text-2xl font-bold tracking-tight">
            Beginner-Friendly Educational Articles
          </h2>
          <ul className="mt-5 grid gap-4 md:grid-cols-3">
            {articles.map((article) => (
              <li key={article.id}>
                <Link
                  href={`/disability-awareness/${article.slug}`}
                  className="ui-card flex h-full flex-col p-5 no-underline transition-shadow hover:shadow-md"
                >
                  <Badge tone="neutral" className="self-start">
                    {article.topicCategory}
                  </Badge>
                  <h3 className="mt-2 text-lg font-bold text-text">{article.title}</h3>
                  <p className="mt-1.5 flex-1 text-sm text-muted">{article.summary}</p>
                  <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary-text">
                    Read article <Icon name="chevron-right" size={16} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* ---------------- India Access & Support Subsection ---------------- */}
      <section
        aria-labelledby="at-india-heading"
        className="rounded-2xl border border-border bg-primary-soft p-6 sm:p-8"
      >
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <Badge tone="info">India Support Ecosystem</Badge>
            <h2 id="at-india-heading" className="mt-2 text-2xl font-bold tracking-tight text-text">
              Assistive Technology: Access and Support in India
            </h2>
            <p className="mt-2 text-sm text-text">
              Learn about the <strong>Rights of Persons with Disabilities Act, 2016</strong>,{" "}
              <strong>DEPwD</strong>, the <strong>ADIP Scheme</strong> (via ARJUN portal &amp;{" "}
              <strong>ALIMCO</strong>), <strong>Unique Disability ID (UDID)</strong>,{" "}
              <strong>Accessible India Campaign (Sugamya Bharat Abhiyan)</strong>,{" "}
              <strong>ISLRTC</strong> and DEPwD National Institutes—including verified eligibility
              notes, required documents and official portal links.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/resources" className="ui-btn ui-btn-primary">
              Explore India Support &amp; Schemes
              <Icon name="arrow-right" size={18} />
            </Link>
            <Link href="/disability-awareness/disability-rights-and-india-initiatives" className="ui-btn ui-btn-secondary">
              RPwD Act 2016 Guide
            </Link>
          </div>
        </div>
      </section>

      {/* ---------------- Frequently Asked Questions ---------------- */}
      <section aria-labelledby="at-faq-heading" className="border-t border-border pt-10">
        <h2 id="at-faq-heading" className="text-2xl font-bold tracking-tight">
          Frequently Asked Questions
        </h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {HUB_FAQS.map((faq) => (
            <Card key={faq.question}>
              <CardTitle as="h3" className="text-base">
                {faq.question}
              </CardTitle>
              <CardDescription className="mt-2 text-sm text-text">
                {faq.answer}
              </CardDescription>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
