"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Icon } from "@/components/icons";
import {
  Badge,
  Card,
  CardTitle,
  ErrorState,
  LoadingState,
  PageHeader,
  type BadgeTone,
} from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  WorkflowTransitionModal,
  type WorkflowTarget,
} from "@/components/views/cms-workflow-modal";
import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/contexts/toast-context";
import api, { ApiFailure } from "@/lib/api/client";
import type { CmsOverview } from "@/lib/api/knowledge-mock";
import type {
  AssistiveTechnology,
  AwarenessCampaign,
  ContentFeedback,
  ContentReviewRecord,
  EducationalArticle,
  GovernmentResource,
  KnowledgeCategoryId,
  PublicationStatus,
  ResearchReference,
  TechType,
} from "@/lib/types";
import { cn } from "@/lib/utils/cn";

type CmsTab =
  | "overview"
  | "technologies"
  | "articles"
  | "resources"
  | "campaigns"
  | "references"
  | "feedback";

const STATUS_TONE: Record<PublicationStatus, BadgeTone> = {
  draft: "neutral",
  fact_check: "info",
  editorial_approval: "warning",
  published: "success",
  needs_review: "warning",
  archived: "danger",
};

const TODAY = new Date().toISOString().slice(0, 10);

export function AdminCmsView() {
  const { user } = useAuth();
  const toast = useToast();

  const [tab, setTab] = useState<CmsTab>("overview");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [overview, setOverview] = useState<CmsOverview | null>(null);
  const [technologies, setTechnologies] = useState<AssistiveTechnology[]>([]);
  const [articles, setArticles] = useState<EducationalArticle[]>([]);
  const [resources, setResources] = useState<GovernmentResource[]>([]);
  const [campaigns, setCampaigns] = useState<AwarenessCampaign[]>([]);
  const [references, setReferences] = useState<ResearchReference[]>([]);
  const [reviews, setReviews] = useState<ContentReviewRecord[]>([]);
  const [feedback, setFeedback] = useState<ContentFeedback[]>([]);

  const [workflowTarget, setWorkflowTarget] = useState<WorkflowTarget | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{
    entityType: ContentReviewRecord["entityType"];
    id: string;
    title: string;
  } | null>(null);

  const [editingTechId, setEditingTechId] = useState<string | null>(null);
  const [editingArticleId, setEditingArticleId] = useState<string | null>(null);
  const [editingResourceId, setEditingResourceId] = useState<string | null>(null);
  const [editingCampaignId, setEditingCampaignId] = useState<string | null>(null);

  // Draft / Edit forms
  const [techForm, setTechForm] = useState({
    name: "",
    slug: "",
    shortDefinition: "",
    primaryCategory: "vision" as KnowledgeCategoryId,
    categories: ["vision"] as KnowledgeCategoryId[],
    techType: "low-tech" as TechType,
    whatItDoes: "",
    howItWorks: "",
    accessAffordability: "",
    referenceId: "ref_who_global_report",
  });

  const [articleForm, setArticleForm] = useState({
    title: "",
    slug: "",
    section: "disability-awareness" as EducationalArticle["section"],
    topicCategory: "Inclusion",
    summary: "",
    body: "",
    referenceId: "ref_uncrpd",
  });

  const [resourceForm, setResourceForm] = useState({
    name: "",
    slug: "",
    organisation: "",
    resourceKind: "scheme" as GovernmentResource["resourceKind"],
    whatItIs: "",
    purpose: "",
    officialUrl: "https://depwd.gov.in/",
    referenceId: "ref_depwd",
  });

  const [campaignForm, setCampaignForm] = useState({
    title: "",
    slug: "",
    observanceType: "campaign" as AwarenessCampaign["observanceType"],
    organiser: "",
    dateWindow: "",
    summary: "",
    officialUrl: "https://depwd.gov.in/",
    isVerifiedActive: false,
    referenceId: "ref_depwd",
  });

  const [refForm, setRefForm] = useState({
    title: "",
    publishingOrganisation: "",
    url: "https://",
    publicationDate: "2026",
    notes: "",
  });

  const [uploadedMediaName, setUploadedMediaName] = useState("");

  const fetchCmsData = useCallback(async () => {
    return Promise.all([
      api.cms.overview(),
      api.cms.listTechnologies(),
      api.cms.listArticles(),
      api.cms.listResources(),
      api.cms.listCampaigns(),
      api.cms.listReferences(),
      api.cms.listReviews(),
      api.cms.listFeedback(),
    ]);
  }, []);

  const applyCmsData = useCallback(
    ([ov, techs, arts, ress, cmps, refs, revs, fbs]: Awaited<
      ReturnType<typeof fetchCmsData>
    >) => {
      setOverview(ov);
      setTechnologies(techs);
      setArticles(arts);
      setResources(ress);
      setCampaigns(cmps);
      setReferences(refs);
      setReviews(revs);
      setFeedback(fbs);
    },
    []
  );

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      applyCmsData(await fetchCmsData());
    } catch (err) {
      setError(
        err instanceof ApiFailure ? err.message : "Could not load CMS workspace."
      );
    } finally {
      setLoading(false);
    }
  }, [fetchCmsData, applyCmsData]);

  useEffect(() => {
    if (user?.role !== "admin") return;
    let active = true;
    fetchCmsData()
      .then((data) => {
        if (active) applyCmsData(data);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof ApiFailure ? err.message : "Could not load CMS workspace."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user?.role, fetchCmsData, applyCmsData]);

  if (user?.role !== "admin") {
    return (
      <div className="mx-auto max-w-3xl">
        <PageHeader
          title="Content & Verification CMS"
          description="Editorial management for Assistive Technology Hub, Disability Awareness & Resources."
          icon="layers"
        />
        <ErrorState
          title="Administrator access required"
          message="Your account has standard user permissions. Only authorized administrators can manage educational content, editorial approvals and visitor feedback moderation."
        />
      </div>
    );
  }

  async function handleCreateTechnology(e: FormEvent) {
    e.preventDefault();
    const selectedCategories = techForm.categories.includes(techForm.primaryCategory)
      ? techForm.categories
      : [techForm.primaryCategory, ...techForm.categories];
    try {
      if (editingTechId) {
        await api.cms.updateTechnology(editingTechId, {
          slug: techForm.slug.trim(),
          name: techForm.name.trim(),
          shortDefinition: techForm.shortDefinition.trim(),
          primaryCategory: techForm.primaryCategory,
          categories: selectedCategories,
          techType: techForm.techType,
          whatItDoes: techForm.whatItDoes.trim(),
          howItWorks: techForm.howItWorks.trim(),
          accessAffordability: techForm.accessAffordability.trim(),
          referenceIds: techForm.referenceId ? [techForm.referenceId] : [],
          lastVerifiedDate: TODAY,
        });
        toast.success("Assistive technology updated.");
      } else {
        await api.cms.createTechnology({
          slug: techForm.slug.trim(),
          name: techForm.name.trim(),
          shortDefinition: techForm.shortDefinition.trim(),
          primaryCategory: techForm.primaryCategory,
          categories: selectedCategories,
          techType: techForm.techType,
          whatItDoes: techForm.whatItDoes.trim(),
          howItWorks: techForm.howItWorks.trim(),
          functionalNeeds: ["Supports independent participation"],
          whoFindsUseful: ["Individuals evaluated for this functional need"],
          mainFeatures: ["Configurable to individual requirements"],
          practicalBenefits: ["Supports daily autonomy"],
          limitations: ["Individual fitting and training considerations apply"],
          typesAndVariations: ["Standard and adapted variants"],
          trainingMaintenance: "Consult a relevant therapist or trainer before routine use.",
          compatibility: "Verify device or environment compatibility locally.",
          accessAffordability: techForm.accessAffordability.trim(),
          costTier: "varies-unverified",
          availabilityNote: "Verify current availability locally.",
          questionsToAsk: ["Does this match my daily environment and support goals?"],
          relatedSlugs: [],
          referenceIds: techForm.referenceId ? [techForm.referenceId] : [],
          diagramKind: "workflow",
          mediaAlt: `${techForm.name.trim()} workflow diagram`,
          mediaCaption: `How ${techForm.name.trim()} supports daily tasks`,
          mediaUrl: "",
          lastVerifiedDate: TODAY,
          nextReviewDate: "2027-06-02",
          featured: false,
        });
        toast.success("Draft technology created (pending fact-check).");
      }
      setEditingTechId(null);
      setTechForm({
        ...techForm,
        name: "",
        slug: "",
        shortDefinition: "",
        categories: [techForm.primaryCategory],
        whatItDoes: "",
        howItWorks: "",
        accessAffordability: "",
      });
      await loadAll();
    } catch (err) {
      toast.error(err instanceof ApiFailure ? err.message : "Could not save technology.");
    }
  }

  async function handleCreateArticle(e: FormEvent) {
    e.preventDefault();
    try {
      if (editingArticleId) {
        await api.cms.updateArticle(editingArticleId, {
          slug: articleForm.slug.trim(),
          title: articleForm.title.trim(),
          section: articleForm.section,
          topicCategory: articleForm.topicCategory.trim(),
          summary: articleForm.summary.trim(),
          bodySections: [
            {
              heading: "Overview",
              paragraphs: [articleForm.body.trim()],
            },
          ],
          referenceIds: articleForm.referenceId ? [articleForm.referenceId] : [],
          lastVerifiedDate: TODAY,
        });
        toast.success("Article updated.");
      } else {
        await api.cms.createArticle({
          slug: articleForm.slug.trim(),
          title: articleForm.title.trim(),
          section: articleForm.section,
          topicCategory: articleForm.topicCategory.trim(),
          summary: articleForm.summary.trim(),
          bodySections: [
            {
              heading: "Overview",
              paragraphs: [articleForm.body.trim()],
            },
          ],
          keyTakeaways: [articleForm.summary.trim()],
          referenceIds: articleForm.referenceId ? [articleForm.referenceId] : [],
          language: "en",
          lastVerifiedDate: TODAY,
          nextReviewDate: "2027-06-02",
          featured: false,
        });
        toast.success("Draft article created (pending fact-check).");
      }
      setEditingArticleId(null);
      setArticleForm({ ...articleForm, title: "", slug: "", summary: "", body: "" });
      await loadAll();
    } catch (err) {
      toast.error(err instanceof ApiFailure ? err.message : "Could not save article.");
    }
  }

  async function handleCreateResource(e: FormEvent) {
    e.preventDefault();
    try {
      if (editingResourceId) {
        await api.cms.updateResource(editingResourceId, {
          slug: resourceForm.slug.trim(),
          name: resourceForm.name.trim(),
          organisation: resourceForm.organisation.trim(),
          resourceKind: resourceForm.resourceKind,
          whatItIs: resourceForm.whatItIs.trim(),
          purpose: resourceForm.purpose.trim(),
          officialUrl: resourceForm.officialUrl.trim(),
          referenceIds: resourceForm.referenceId ? [resourceForm.referenceId] : [],
          lastVerifiedDate: TODAY,
        });
        toast.success("Resource updated.");
      } else {
        await api.cms.createResource({
          slug: resourceForm.slug.trim(),
          name: resourceForm.name.trim(),
          shortName: resourceForm.name.trim().slice(0, 30),
          organisation: resourceForm.organisation.trim(),
          geographicScope: "India",
          resourceKind: resourceForm.resourceKind,
          whatItIs: resourceForm.whatItIs.trim(),
          purpose: resourceForm.purpose.trim(),
          eligibility: "Verify latest eligibility criteria on the official portal.",
          applicationProcess: "Apply through the official linked portal.",
          requiredDocuments: [],
          officialUrl: resourceForm.officialUrl.trim(),
          referenceIds: resourceForm.referenceId ? [resourceForm.referenceId] : [],
          lastVerifiedDate: TODAY,
          nextReviewDate: "2027-06-02",
        });
        toast.success("Draft resource created (pending fact-check).");
      }
      setEditingResourceId(null);
      setResourceForm({
        ...resourceForm,
        name: "",
        slug: "",
        organisation: "",
        whatItIs: "",
        purpose: "",
      });
      await loadAll();
    } catch (err) {
      toast.error(err instanceof ApiFailure ? err.message : "Could not save resource.");
    }
  }

  async function handleCreateCampaign(e: FormEvent) {
    e.preventDefault();
    try {
      if (editingCampaignId) {
        await api.cms.updateCampaign(editingCampaignId, {
          slug: campaignForm.slug.trim(),
          title: campaignForm.title.trim(),
          observanceType: campaignForm.observanceType,
          organiser: campaignForm.organiser.trim(),
          dateWindow: campaignForm.dateWindow.trim(),
          summary: campaignForm.summary.trim(),
          officialUrl: campaignForm.officialUrl.trim(),
          isVerifiedActive: campaignForm.isVerifiedActive,
          referenceIds: campaignForm.referenceId ? [campaignForm.referenceId] : [],
          lastVerifiedDate: TODAY,
        });
        toast.success("Campaign updated.");
      } else {
        await api.cms.createCampaign({
          slug: campaignForm.slug.trim(),
          title: campaignForm.title.trim(),
          observanceType: campaignForm.observanceType,
          organiser: campaignForm.organiser.trim(),
          dateWindow: campaignForm.dateWindow.trim(),
          location: "India",
          summary: campaignForm.summary.trim(),
          howToParticipate: "Verify event details with the organizer before participating.",
          officialUrl: campaignForm.officialUrl.trim(),
          isVerifiedActive: campaignForm.isVerifiedActive,
          referenceIds: campaignForm.referenceId ? [campaignForm.referenceId] : [],
          lastVerifiedDate: TODAY,
          nextReviewDate: "2027-06-02",
        });
        toast.success("Draft campaign created.");
      }
      setEditingCampaignId(null);
      setCampaignForm({
        ...campaignForm,
        title: "",
        slug: "",
        organiser: "",
        dateWindow: "",
        summary: "",
      });
      await loadAll();
    } catch (err) {
      toast.error(err instanceof ApiFailure ? err.message : "Could not save campaign.");
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    if (deleteTarget.entityType === "technology") {
      await api.cms.deleteTechnology(deleteTarget.id);
    } else if (deleteTarget.entityType === "article") {
      await api.cms.deleteArticle(deleteTarget.id);
    } else if (deleteTarget.entityType === "resource") {
      await api.cms.deleteResource(deleteTarget.id);
    } else {
      await api.cms.deleteCampaign(deleteTarget.id);
    }
    toast.success(`Deleted "${deleteTarget.title}".`);
    setDeleteTarget(null);
    await loadAll();
  }

  async function handleCreateReference(e: FormEvent) {
    e.preventDefault();
    try {
      await api.cms.upsertReference({
        title: refForm.title.trim(),
        publishingOrganisation: refForm.publishingOrganisation.trim(),
        url: refForm.url.trim(),
        publicationDate: refForm.publicationDate.trim(),
        lastAccessedDate: TODAY,
        lastVerifiedDate: TODAY,
        notes: refForm.notes.trim(),
      });
      setRefForm({
        title: "",
        publishingOrganisation: "",
        url: "https://",
        publicationDate: "2026",
        notes: "",
      });
      toast.success("Research reference saved.");
      await loadAll();
    } catch (err) {
      toast.error(err instanceof ApiFailure ? err.message : "Could not save reference.");
    }
  }

  async function handleMediaUpload(file: File | undefined) {
    if (!file) return;
    try {
      const uploaded = await api.cms.uploadMedia(file);
      setUploadedMediaName(`${uploaded.originalName} (${uploaded.id})`);
      toast.success(`Approved image uploaded: ${uploaded.originalName}`);
    } catch (err) {
      toast.error(err instanceof ApiFailure ? err.message : "Upload failed.");
    }
  }

  async function handleModerate(
    id: string,
    moderationStatus: ContentFeedback["moderationStatus"]
  ) {
    try {
      await api.cms.moderateFeedback(id, { moderationStatus });
      toast.success(`Feedback marked as ${moderationStatus}.`);
      await loadAll();
    } catch (err) {
      toast.error(err instanceof ApiFailure ? err.message : "Could not update feedback.");
    }
  }

  const tabs: { id: CmsTab; label: string }[] = [
    { id: "overview", label: "Overview & Reviews" },
    { id: "technologies", label: `Technologies (${technologies.length})` },
    { id: "articles", label: `Articles (${articles.length})` },
    { id: "resources", label: `Resources (${resources.length})` },
    { id: "campaigns", label: `Campaigns (${campaigns.length})` },
    { id: "references", label: `References (${references.length})` },
    { id: "feedback", label: `Feedback (${feedback.length})` },
  ];

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="Content & Verification CMS"
        description="Manage assistive technologies, awareness articles, government schemes, campaigns, primary references and visitor feedback through the editorial verification workflow."
        icon="layers"
      />

      {/* Tab strip */}
      <div role="tablist" aria-label="CMS sections" className="mb-6 flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              "ui-btn ui-btn-sm",
              tab === t.id ? "ui-btn-primary" : "ui-btn-secondary"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingState label="Loading CMS records…" />
      ) : error ? (
        <ErrorState message={error} onRetry={() => void loadAll()} />
      ) : (
        <>
          {tab === "overview" && overview ? (
            <div className="flex flex-col gap-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Card>
                  <CardTitle as="h2" className="text-base">
                    Assistive Technologies
                  </CardTitle>
                  <p className="mt-2 text-2xl font-extrabold">{overview.technologies.published}</p>
                  <p className="text-xs text-muted">
                    Published · {overview.technologies.draft} draft ·{" "}
                    {overview.technologies.fact_check} fact-check
                  </p>
                </Card>
                <Card>
                  <CardTitle as="h2" className="text-base">
                    Educational Articles
                  </CardTitle>
                  <p className="mt-2 text-2xl font-extrabold">{overview.articles.published}</p>
                  <p className="text-xs text-muted">
                    Published · {overview.articles.draft} draft · {overview.articles.fact_check}{" "}
                    fact-check
                  </p>
                </Card>
                <Card>
                  <CardTitle as="h2" className="text-base">
                    Government Resources
                  </CardTitle>
                  <p className="mt-2 text-2xl font-extrabold">{overview.resources.published}</p>
                  <p className="text-xs text-muted">
                    Published · {overview.resources.needs_review} needs review
                  </p>
                </Card>
                <Card>
                  <CardTitle as="h2" className="text-base">
                    Pending Visitor Feedback
                  </CardTitle>
                  <p className="mt-2 text-2xl font-extrabold">{overview.pendingFeedback}</p>
                  <p className="text-xs text-muted">{overview.totalReviews} review records logged</p>
                </Card>
              </div>

              <Card>
                <CardTitle as="h2">Upload Approved Media (Images &amp; Videos)</CardTitle>
                <p className="mt-1 text-sm text-muted">
                  Validated by MIME type, extension and size cap (PNG/JPEG/WebP ≤ 10 MB;
                  MP4/WebM ≤ 25 MB) via backend FileService.
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <input
                    type="file"
                    aria-label="Upload approved CMS image or video"
                    accept="image/png,image/jpeg,image/webp,video/mp4,video/webm"
                    onChange={(e) => void handleMediaUpload(e.target.files?.[0])}
                    className="ui-input max-w-sm"
                  />
                  {uploadedMediaName ? (
                    <Badge tone="success">Uploaded: {uploadedMediaName}</Badge>
                  ) : null}
                </div>
              </Card>

              <Card>
                <CardTitle as="h2">Recent Fact-Verification &amp; Editorial Audit Log</CardTitle>
                {reviews.length === 0 ? (
                  <p className="mt-2 text-sm text-muted">
                    No editorial transitions recorded in this session yet. Use &ldquo;Review /
                    Transition&rdquo; on any item to log a verified transition.
                  </p>
                ) : (
                  <ul className="mt-3 space-y-2 text-sm">
                    {reviews.slice(0, 10).map((r) => (
                      <li
                        key={r.id}
                        className="rounded-lg border border-border bg-bg p-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-bold">
                            {r.entityType} ({r.entityId})
                          </span>
                          <span className="text-xs text-muted">
                            {r.fromStatus} → {r.toStatus} · {r.reviewerName}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-text">{r.outcome}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            </div>
          ) : null}

          {tab === "technologies" ? (
            <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
              <Card>
                <CardTitle as="h2">
                  {editingTechId ? "Edit Assistive Technology" : "Add Draft Assistive Technology"}
                </CardTitle>
                <p className="mt-1 text-xs text-muted">
                  {editingTechId
                    ? "Update entry details or category assignments, then run Review to re-verify."
                    : "New entries start as draft and require fact-check & editorial approval before appearing publicly."}
                </p>
                <form onSubmit={handleCreateTechnology} className="mt-4 flex flex-col gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Technology name"
                    value={techForm.name}
                    onChange={(e) => setTechForm({ ...techForm, name: e.target.value })}
                    className="ui-input"
                  />
                  <input
                    type="text"
                    required
                    placeholder="slug-like-this"
                    value={techForm.slug}
                    onChange={(e) => setTechForm({ ...techForm, slug: e.target.value })}
                    className="ui-input"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      aria-label="Primary category"
                      value={techForm.primaryCategory}
                      onChange={(e) =>
                        setTechForm({
                          ...techForm,
                          primaryCategory: e.target.value as KnowledgeCategoryId,
                        })
                      }
                      className="ui-select"
                    >
                      <option value="vision">Vision</option>
                      <option value="hearing">Hearing</option>
                      <option value="mobility">Mobility</option>
                      <option value="communication">Communication</option>
                      <option value="cognitive">Cognitive</option>
                      <option value="daily-life">Daily Living</option>
                    </select>
                    <select
                      aria-label="Technology type"
                      value={techForm.techType}
                      onChange={(e) =>
                        setTechForm({ ...techForm, techType: e.target.value as TechType })
                      }
                      className="ui-select"
                    >
                      <option value="non-electronic">Non-electronic</option>
                      <option value="low-tech">Low-tech</option>
                      <option value="digital">Digital</option>
                      <option value="advanced">Advanced</option>
                    </select>
                  </div>
                  <fieldset className="rounded-lg border border-border p-2.5">
                    <legend className="px-1 text-xs font-semibold text-muted">
                      Overlapping categories
                    </legend>
                    <div className="flex flex-wrap gap-2 text-xs">
                      {(
                        [
                          ["vision", "Vision"],
                          ["hearing", "Hearing"],
                          ["mobility", "Mobility"],
                          ["communication", "Communication"],
                          ["cognitive", "Cognitive"],
                          ["daily-life", "Daily Living"],
                        ] as const
                      ).map(([catId, label]) => {
                        const checked = techForm.categories.includes(catId);
                        return (
                          <label key={catId} className="flex items-center gap-1">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() =>
                                setTechForm((prev) => ({
                                  ...prev,
                                  categories: checked
                                    ? prev.categories.filter((c) => c !== catId)
                                    : [...prev.categories, catId],
                                }))
                              }
                            />
                            {label}
                          </label>
                        );
                      })}
                    </div>
                  </fieldset>
                  <textarea
                    required
                    rows={2}
                    placeholder="Short definition (10+ chars)"
                    value={techForm.shortDefinition}
                    onChange={(e) =>
                      setTechForm({ ...techForm, shortDefinition: e.target.value })
                    }
                    className="ui-textarea"
                  />
                  <textarea
                    required
                    rows={2}
                    placeholder="What it does (10+ chars)"
                    value={techForm.whatItDoes}
                    onChange={(e) => setTechForm({ ...techForm, whatItDoes: e.target.value })}
                    className="ui-textarea"
                  />
                  <textarea
                    required
                    rows={2}
                    placeholder="How it works (10+ chars)"
                    value={techForm.howItWorks}
                    onChange={(e) => setTechForm({ ...techForm, howItWorks: e.target.value })}
                    className="ui-textarea"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Access & affordability note"
                    value={techForm.accessAffordability}
                    onChange={(e) =>
                      setTechForm({ ...techForm, accessAffordability: e.target.value })
                    }
                    className="ui-input"
                  />
                  <select
                    aria-label="Research reference"
                    value={techForm.referenceId}
                    onChange={(e) => setTechForm({ ...techForm, referenceId: e.target.value })}
                    className="ui-select"
                  >
                    {references.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.title}
                      </option>
                    ))}
                  </select>
                  <div className="flex flex-wrap gap-2">
                    <button type="submit" className="ui-btn ui-btn-primary">
                      <Icon name="plus" size={16} />
                      {editingTechId ? "Save Changes" : "Save Draft Technology"}
                    </button>
                    {editingTechId ? (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingTechId(null);
                          setTechForm({
                            name: "",
                            slug: "",
                            shortDefinition: "",
                            primaryCategory: "vision",
                            categories: ["vision"],
                            techType: "low-tech",
                            whatItDoes: "",
                            howItWorks: "",
                            accessAffordability: "",
                            referenceId: "ref_who_global_report",
                          });
                        }}
                        className="ui-btn ui-btn-ghost"
                      >
                        Cancel Edit
                      </button>
                    ) : null}
                  </div>
                </form>
              </Card>

              <Card>
                <CardTitle as="h2">All Technologies ({technologies.length})</CardTitle>
                <ul
                  tabIndex={0}
                  aria-label="Assistive technologies list"
                  className="mt-3 max-h-[38rem] space-y-2 overflow-y-auto pr-1"
                >
                  {technologies.map((t) => (
                    <li
                      key={t.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-bg p-3 text-sm"
                    >
                      <div>
                        <p className="font-bold text-text">{t.name}</p>
                        <p className="text-xs text-muted">
                          /{t.slug} · {t.categories.join(", ")} · Verified {t.lastVerifiedDate}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge tone={STATUS_TONE[t.publicationStatus]}>
                          {t.publicationStatus.replace("_", " ")}
                        </Badge>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingTechId(t.id);
                            setTechForm({
                              name: t.name,
                              slug: t.slug,
                              shortDefinition: t.shortDefinition,
                              primaryCategory: t.primaryCategory,
                              categories: t.categories,
                              techType: t.techType,
                              whatItDoes: t.whatItDoes,
                              howItWorks: t.howItWorks,
                              accessAffordability: t.accessAffordability,
                              referenceId: t.referenceIds[0] ?? "ref_who_global_report",
                            });
                          }}
                          className="ui-btn ui-btn-ghost ui-btn-sm"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setWorkflowTarget({
                              entityType: "technology",
                              entityId: t.id,
                              title: t.name,
                              currentStatus: t.publicationStatus,
                              hasReferences: t.referenceIds.length > 0,
                            })
                          }
                          className="ui-btn ui-btn-secondary ui-btn-sm"
                        >
                          Review
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDeleteTarget({ entityType: "technology", id: t.id, title: t.name })
                          }
                          aria-label={`Delete ${t.name}`}
                          className="ui-btn ui-btn-ghost ui-btn-sm text-danger-text"
                        >
                          <Icon name="trash" size={14} />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </Card>
            </div>
          ) : null}

          {tab === "articles" ? (
            <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
              <Card>
                <CardTitle as="h2">
                  {editingArticleId ? "Edit Educational Article" : "Add Draft Educational Article"}
                </CardTitle>
                <form onSubmit={handleCreateArticle} className="mt-4 flex flex-col gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Article title"
                    value={articleForm.title}
                    onChange={(e) => setArticleForm({ ...articleForm, title: e.target.value })}
                    className="ui-input"
                  />
                  <input
                    type="text"
                    required
                    placeholder="article-slug"
                    value={articleForm.slug}
                    onChange={(e) => setArticleForm({ ...articleForm, slug: e.target.value })}
                    className="ui-input"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      aria-label="Article section"
                      value={articleForm.section}
                      onChange={(e) =>
                        setArticleForm({
                          ...articleForm,
                          section: e.target.value as EducationalArticle["section"],
                        })
                      }
                      className="ui-select"
                    >
                      <option value="disability-awareness">Disability Awareness</option>
                      <option value="assistive-technology">Assistive Technology</option>
                    </select>
                    <input
                      type="text"
                      required
                      placeholder="Topic category"
                      value={articleForm.topicCategory}
                      onChange={(e) =>
                        setArticleForm({ ...articleForm, topicCategory: e.target.value })
                      }
                      className="ui-input"
                    />
                  </div>
                  <textarea
                    required
                    rows={2}
                    placeholder="Summary (10+ chars)"
                    value={articleForm.summary}
                    onChange={(e) => setArticleForm({ ...articleForm, summary: e.target.value })}
                    className="ui-textarea"
                  />
                  <textarea
                    required
                    rows={3}
                    placeholder="Body text"
                    value={articleForm.body}
                    onChange={(e) => setArticleForm({ ...articleForm, body: e.target.value })}
                    className="ui-textarea"
                  />
                  <select
                    aria-label="Article reference"
                    value={articleForm.referenceId}
                    onChange={(e) =>
                      setArticleForm({ ...articleForm, referenceId: e.target.value })
                    }
                    className="ui-select"
                  >
                    {references.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.title}
                      </option>
                    ))}
                  </select>
                  <div className="flex flex-wrap gap-2">
                    <button type="submit" className="ui-btn ui-btn-primary">
                      {editingArticleId ? "Save Changes" : "Save Draft Article"}
                    </button>
                    {editingArticleId ? (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingArticleId(null);
                          setArticleForm({
                            title: "",
                            slug: "",
                            section: "disability-awareness",
                            topicCategory: "Inclusion",
                            summary: "",
                            body: "",
                            referenceId: "ref_uncrpd",
                          });
                        }}
                        className="ui-btn ui-btn-ghost"
                      >
                        Cancel Edit
                      </button>
                    ) : null}
                  </div>
                </form>
              </Card>

              <Card>
                <CardTitle as="h2">All Articles ({articles.length})</CardTitle>
                <ul className="mt-3 space-y-2">
                  {articles.map((a) => (
                    <li
                      key={a.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-bg p-3 text-sm"
                    >
                      <div>
                        <p className="font-bold text-text">{a.title}</p>
                        <p className="text-xs text-muted">
                          {a.section} · Verified {a.lastVerifiedDate}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge tone={STATUS_TONE[a.publicationStatus]}>
                          {a.publicationStatus.replace("_", " ")}
                        </Badge>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingArticleId(a.id);
                            setArticleForm({
                              title: a.title,
                              slug: a.slug,
                              section: a.section,
                              topicCategory: a.topicCategory,
                              summary: a.summary,
                              body: a.bodySections[0]?.paragraphs[0] ?? a.summary,
                              referenceId: a.referenceIds[0] ?? "ref_uncrpd",
                            });
                          }}
                          className="ui-btn ui-btn-ghost ui-btn-sm"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setWorkflowTarget({
                              entityType: "article",
                              entityId: a.id,
                              title: a.title,
                              currentStatus: a.publicationStatus,
                              hasReferences: a.referenceIds.length > 0,
                            })
                          }
                          className="ui-btn ui-btn-secondary ui-btn-sm"
                        >
                          Review
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDeleteTarget({ entityType: "article", id: a.id, title: a.title })
                          }
                          aria-label={`Delete ${a.title}`}
                          className="ui-btn ui-btn-ghost ui-btn-sm text-danger-text"
                        >
                          <Icon name="trash" size={14} />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </Card>
            </div>
          ) : null}

          {tab === "resources" ? (
            <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
              <Card>
                <CardTitle as="h2">
                  {editingResourceId ? "Edit Government Resource" : "Add Draft Government Resource"}
                </CardTitle>
                <form onSubmit={handleCreateResource} className="mt-4 flex flex-col gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Resource / Scheme name"
                    value={resourceForm.name}
                    onChange={(e) => setResourceForm({ ...resourceForm, name: e.target.value })}
                    className="ui-input"
                  />
                  <input
                    type="text"
                    required
                    placeholder="resource-slug"
                    value={resourceForm.slug}
                    onChange={(e) => setResourceForm({ ...resourceForm, slug: e.target.value })}
                    className="ui-input"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Publishing organisation"
                    value={resourceForm.organisation}
                    onChange={(e) =>
                      setResourceForm({ ...resourceForm, organisation: e.target.value })
                    }
                    className="ui-input"
                  />
                  <input
                    type="url"
                    required
                    placeholder="https://official-portal.gov.in/"
                    value={resourceForm.officialUrl}
                    onChange={(e) =>
                      setResourceForm({ ...resourceForm, officialUrl: e.target.value })
                    }
                    className="ui-input"
                  />
                  <textarea
                    required
                    rows={2}
                    placeholder="What it is (10+ chars)"
                    value={resourceForm.whatItIs}
                    onChange={(e) =>
                      setResourceForm({ ...resourceForm, whatItIs: e.target.value })
                    }
                    className="ui-textarea"
                  />
                  <textarea
                    required
                    rows={2}
                    placeholder="Purpose (10+ chars)"
                    value={resourceForm.purpose}
                    onChange={(e) => setResourceForm({ ...resourceForm, purpose: e.target.value })}
                    className="ui-textarea"
                  />
                  <div className="flex flex-wrap gap-2">
                    <button type="submit" className="ui-btn ui-btn-primary">
                      {editingResourceId ? "Save Changes" : "Save Draft Resource"}
                    </button>
                    {editingResourceId ? (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingResourceId(null);
                          setResourceForm({
                            name: "",
                            slug: "",
                            organisation: "",
                            resourceKind: "scheme",
                            whatItIs: "",
                            purpose: "",
                            officialUrl: "https://depwd.gov.in/",
                            referenceId: "ref_depwd",
                          });
                        }}
                        className="ui-btn ui-btn-ghost"
                      >
                        Cancel Edit
                      </button>
                    ) : null}
                  </div>
                </form>
              </Card>

              <Card>
                <CardTitle as="h2">All Resources ({resources.length})</CardTitle>
                <ul className="mt-3 space-y-2">
                  {resources.map((r) => (
                    <li
                      key={r.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-bg p-3 text-sm"
                    >
                      <div>
                        <p className="font-bold text-text">{r.name}</p>
                        <p className="text-xs text-muted">
                          {r.organisation} · Verified {r.lastVerifiedDate}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge tone={STATUS_TONE[r.publicationStatus]}>
                          {r.publicationStatus.replace("_", " ")}
                        </Badge>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingResourceId(r.id);
                            setResourceForm({
                              name: r.name,
                              slug: r.slug,
                              organisation: r.organisation,
                              resourceKind: r.resourceKind,
                              whatItIs: r.whatItIs,
                              purpose: r.purpose,
                              officialUrl: r.officialUrl,
                              referenceId: r.referenceIds[0] ?? "ref_depwd",
                            });
                          }}
                          className="ui-btn ui-btn-ghost ui-btn-sm"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setWorkflowTarget({
                              entityType: "resource",
                              entityId: r.id,
                              title: r.name,
                              currentStatus: r.publicationStatus,
                              hasReferences: r.referenceIds.length > 0,
                            })
                          }
                          className="ui-btn ui-btn-secondary ui-btn-sm"
                        >
                          Review
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDeleteTarget({ entityType: "resource", id: r.id, title: r.name })
                          }
                          aria-label={`Delete ${r.name}`}
                          className="ui-btn ui-btn-ghost ui-btn-sm text-danger-text"
                        >
                          <Icon name="trash" size={14} />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </Card>
            </div>
          ) : null}

          {tab === "campaigns" ? (
            <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
              <Card>
                <CardTitle as="h2">
                  {editingCampaignId ? "Edit Awareness Campaign" : "Add Draft Awareness Campaign"}
                </CardTitle>
                <form onSubmit={handleCreateCampaign} className="mt-4 flex flex-col gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Campaign or observance title"
                    value={campaignForm.title}
                    onChange={(e) => setCampaignForm({ ...campaignForm, title: e.target.value })}
                    className="ui-input"
                  />
                  <input
                    type="text"
                    required
                    placeholder="campaign-slug"
                    value={campaignForm.slug}
                    onChange={(e) => setCampaignForm({ ...campaignForm, slug: e.target.value })}
                    className="ui-input"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Organiser"
                    value={campaignForm.organiser}
                    onChange={(e) =>
                      setCampaignForm({ ...campaignForm, organiser: e.target.value })
                    }
                    className="ui-input"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Verified dates (e.g., 3 December 2026)"
                    value={campaignForm.dateWindow}
                    onChange={(e) =>
                      setCampaignForm({ ...campaignForm, dateWindow: e.target.value })
                    }
                    className="ui-input"
                  />
                  <textarea
                    required
                    rows={2}
                    placeholder="Summary (10+ chars)"
                    value={campaignForm.summary}
                    onChange={(e) => setCampaignForm({ ...campaignForm, summary: e.target.value })}
                    className="ui-textarea"
                  />
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={campaignForm.isVerifiedActive}
                      onChange={(e) =>
                        setCampaignForm({
                          ...campaignForm,
                          isVerifiedActive: e.target.checked,
                        })
                      }
                      className="size-4 accent-[var(--primary)]"
                    />
                    Dates &amp; organiser verified as currently active
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <button type="submit" className="ui-btn ui-btn-primary">
                      {editingCampaignId ? "Save Changes" : "Save Draft Campaign"}
                    </button>
                    {editingCampaignId ? (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCampaignId(null);
                          setCampaignForm({
                            title: "",
                            slug: "",
                            observanceType: "campaign",
                            organiser: "",
                            dateWindow: "",
                            summary: "",
                            officialUrl: "https://depwd.gov.in/",
                            isVerifiedActive: false,
                            referenceId: "ref_depwd",
                          });
                        }}
                        className="ui-btn ui-btn-ghost"
                      >
                        Cancel Edit
                      </button>
                    ) : null}
                  </div>
                </form>
              </Card>

              <Card>
                <CardTitle as="h2">All Campaigns ({campaigns.length})</CardTitle>
                <ul className="mt-3 space-y-2">
                  {campaigns.map((c) => (
                    <li
                      key={c.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-bg p-3 text-sm"
                    >
                      <div>
                        <p className="font-bold text-text">{c.title}</p>
                        <p className="text-xs text-muted">
                          {c.organiser} · {c.dateWindow}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge tone={STATUS_TONE[c.publicationStatus]}>
                          {c.publicationStatus.replace("_", " ")}
                        </Badge>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCampaignId(c.id);
                            setCampaignForm({
                              title: c.title,
                              slug: c.slug,
                              observanceType: c.observanceType,
                              organiser: c.organiser,
                              dateWindow: c.dateWindow,
                              summary: c.summary,
                              officialUrl: c.officialUrl,
                              isVerifiedActive: c.isVerifiedActive,
                              referenceId: c.referenceIds[0] ?? "ref_depwd",
                            });
                          }}
                          className="ui-btn ui-btn-ghost ui-btn-sm"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setWorkflowTarget({
                              entityType: "campaign",
                              entityId: c.id,
                              title: c.title,
                              currentStatus: c.publicationStatus,
                              hasReferences: c.referenceIds.length > 0,
                            })
                          }
                          className="ui-btn ui-btn-secondary ui-btn-sm"
                        >
                          Review
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDeleteTarget({ entityType: "campaign", id: c.id, title: c.title })
                          }
                          aria-label={`Delete ${c.title}`}
                          className="ui-btn ui-btn-ghost ui-btn-sm text-danger-text"
                        >
                          <Icon name="trash" size={14} />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </Card>
            </div>
          ) : null}

          {tab === "references" ? (
            <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
              <Card>
                <CardTitle as="h2">Add Primary Research Reference</CardTitle>
                <form onSubmit={handleCreateReference} className="mt-4 flex flex-col gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Source title"
                    value={refForm.title}
                    onChange={(e) => setRefForm({ ...refForm, title: e.target.value })}
                    className="ui-input"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Publishing organisation"
                    value={refForm.publishingOrganisation}
                    onChange={(e) =>
                      setRefForm({ ...refForm, publishingOrganisation: e.target.value })
                    }
                    className="ui-input"
                  />
                  <input
                    type="url"
                    required
                    placeholder="https://..."
                    value={refForm.url}
                    onChange={(e) => setRefForm({ ...refForm, url: e.target.value })}
                    className="ui-input"
                  />
                  <input
                    type="text"
                    placeholder="Publication date (e.g., 2023-10-05)"
                    value={refForm.publicationDate}
                    onChange={(e) =>
                      setRefForm({ ...refForm, publicationDate: e.target.value })
                    }
                    className="ui-input"
                  />
                  <textarea
                    rows={2}
                    placeholder="Verification notes"
                    value={refForm.notes}
                    onChange={(e) => setRefForm({ ...refForm, notes: e.target.value })}
                    className="ui-textarea"
                  />
                  <button type="submit" className="ui-btn ui-btn-primary">
                    Save Reference
                  </button>
                </form>
              </Card>

              <Card>
                <CardTitle as="h2">Verified References ({references.length})</CardTitle>
                <ul className="mt-3 space-y-2 text-sm">
                  {references.map((r) => (
                    <li key={r.id} className="rounded-lg border border-border bg-bg p-3">
                      <p className="font-bold text-text">{r.title}</p>
                      <p className="text-xs text-muted">
                        {r.publishingOrganisation} · Verified {r.lastVerifiedDate} · ID:{" "}
                        <code>{r.id}</code>
                      </p>
                    </li>
                  ))}
                </ul>
              </Card>
            </div>
          ) : null}

          {tab === "feedback" ? (
            <Card>
              <CardTitle as="h2">Visitor Feedback Moderation ({feedback.length})</CardTitle>
              {feedback.length === 0 ? (
                <p className="mt-3 text-sm text-muted">
                  No visitor feedback submissions yet. Feedback submitted from any technology,
                  article or resource page appears here for moderation.
                </p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {feedback.map((item) => (
                    <li
                      key={item.id}
                      className="rounded-lg border border-border bg-bg p-4 text-sm"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap gap-2">
                          <Badge tone="info">{item.feedbackCategory}</Badge>
                          <Badge tone="neutral">
                            {item.entityType}
                            {item.entitySlug ? ` / ${item.entitySlug}` : ""}
                          </Badge>
                          <Badge
                            tone={
                              item.moderationStatus === "resolved"
                                ? "success"
                                : item.moderationStatus === "pending"
                                  ? "warning"
                                  : "neutral"
                            }
                          >
                            {item.moderationStatus}
                          </Badge>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {(["reviewed", "resolved", "dismissed"] as const).map((status) => (
                            <button
                              key={status}
                              type="button"
                              onClick={() => void handleModerate(item.id, status)}
                              className="ui-btn ui-btn-secondary ui-btn-sm"
                            >
                              Mark {status}
                            </button>
                          ))}
                        </div>
                      </div>
                      <p className="mt-2 text-text">{item.message}</p>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          ) : null}
        </>
      )}

      <WorkflowTransitionModal
        target={workflowTarget}
        onClose={() => setWorkflowTarget(null)}
        onCompleted={() => void loadAll()}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete CMS Entry"
        message={
          deleteTarget
            ? `Permanently delete "${deleteTarget.title}"? If this entry is only outdated, consider archiving it via Review instead.`
            : ""
        }
        confirmLabel="Delete"
        destructive
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
