/**
 * Zod request schemas (validation layer).
 * File size/type rules mirror frontend FILE_RULES:
 *   images/documents ≤ 10 MB, audio ≤ 25 MB.
 */

import { z } from "zod";

export const LOCALES = ["en", "hi", "kn", "es"] as const;

const email = z
  .string()
  .trim()
  .min(1, "Email is required")
  .email("Enter a valid email address");

const password = z
  .string()
  .min(8, "Password must be at least 8 characters")
  // Upper bound guards scrypt hashing against oversized-input DoS.
  .max(128, "Password must be at most 128 characters");

export const registerSchema = z.object({
  displayName: z.string().trim().min(2, "Enter at least 2 characters").max(80),
  email,
  password,
});

export const loginSchema = z.object({
  email: z.string().trim().min(1, "Email is required").max(254, "Email is too long"),
  password: z.string().min(1, "Password is required").max(128, "Password is too long"),
});

export const passwordResetSchema = z.object({
  email,
});

export const profileUpdateSchema = z
  .object({
    displayName: z.string().trim().min(2, "Enter at least 2 characters").max(80).optional(),
    preferredLocale: z.enum(LOCALES).optional(),
    onboarded: z.boolean().optional(),
  })
  .refine((v) => Object.keys(v).length > 0, {
    message: "Provide at least one field to update",
  });

export const preferencesUpdateSchema = z
  .object({
    textScale: z.number().min(0.5).max(2),
    contrastMode: z.enum(["normal", "high"]).optional(),
    reducedMotion: z.boolean().optional(),
    captionsEnabled: z.boolean().optional(),
    preferredLanguage: z.enum(LOCALES).optional(),
    outputMode: z.enum(["screen", "speech", "both"]).optional(),
    speechRate: z.number().min(0.5).max(2).optional(),
  })
  .refine((v) => Object.keys(v).length > 0, {
    message: "Provide at least one field to update",
  });

export const fileKindSchema = z.enum(["image", "document", "audio"]);

export const visionJobSchema = z.object({
  fileId: z.string().min(1, "fileId is required"),
  simulateFailure: z.boolean().optional(),
});

export const learningJobSchema = z
  .object({
    sourceText: z.string().min(1, "sourceText is required").max(100_000),
    simulateFailure: z.boolean().optional(),
  })
  .refine((v) => Object.keys(v).length > 0, { message: "Empty body" });

export const simplifySchema = z.object({
  sourceText: z.string().min(1, "sourceText is required").max(100_000),
  level: z.enum(["simple", "medium", "detailed"]).optional(),
  simulateFailure: z.boolean().optional(),
});

export const summarizeSchema = z.object({
  sourceText: z.string().min(1, "sourceText is required").max(100_000),
  sentenceCount: z.number().int().min(1).max(20).optional(),
  simulateFailure: z.boolean().optional(),
});

export const boardCreateSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(80),
  language: z.enum(LOCALES).optional(),
});

export const boardUpdateSchema = z
  .object({
    title: z.string().trim().min(1, "Title is required").max(80).optional(),
    language: z.enum(LOCALES).optional(),
  })
  .refine((v) => Object.keys(v).length > 0, {
    message: "Provide at least one field to update",
  });

export const boardItemCreateSchema = z.object({
  label: z.string().trim().min(1, "Label is required").max(60),
  spokenText: z.string().trim().max(240).optional(),
  symbol: z.string().trim().min(1).max(8),
});

export const boardItemUpdateSchema = z
  .object({
    label: z.string().trim().min(1, "Label is required").max(60).optional(),
    spokenText: z.string().trim().max(240).optional(),
    symbol: z.string().trim().min(1).max(8).optional(),
    position: z.number().int().min(1).optional(),
  })
  .refine((v) => Object.keys(v).length > 0, {
    message: "Provide at least one field to update",
  });

export const phraseCreateSchema = z.object({
  phrase: z.string().trim().min(1, "Phrase is required").max(240),
  category: z.string().trim().min(1, "Category is required").max(40),
});

export const reminderCreateSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(80),
  description: z.string().trim().max(500).optional(),
  scheduledAt: z.string().datetime({ message: "scheduledAt must be an ISO date" }),
  timezone: z.string().trim().min(1).max(64).optional(),
  isCompleted: z.boolean().optional(),
});

export const reminderUpdateSchema = z
  .object({
    title: z.string().trim().min(1, "Title is required").max(80).optional(),
    description: z.string().trim().max(500).optional(),
    scheduledAt: z.string().datetime().optional(),
    timezone: z.string().trim().min(1).max(64).optional(),
    isCompleted: z.boolean().optional(),
  })
  .refine((v) => Object.keys(v).length > 0, {
    message: "Provide at least one field to update",
  });

export const feedbackSchema = z.object({
  module: z.enum(["vision", "hearing", "communication", "learning", "hands-free", "daily-life", "general"]),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().max(2000).optional(),
});

export const contactSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(80),
  email,
  subject: z.string().trim().min(1, "Subject is required").max(120),
  message: z.string().trim().min(1, "Message is required").max(5000),
});

export const activityQuerySchema = z.object({
  module: z
    .enum(["vision", "hearing", "communication", "learning", "hands-free", "daily-life", "general"])
    .optional(),
  limit: z.coerce.number().int().min(1).max(200).optional(),
});

export const jobsQuerySchema = z.object({
  module: z
    .enum(["vision", "hearing", "communication", "learning", "hands-free", "daily-life"])
    .optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
});

/* -------------------------------------------------------------------------- */
/*  Knowledge Hub & CMS Schemas                                               */
/* -------------------------------------------------------------------------- */

const safeHttpUrl = z
  .string()
  .trim()
  .url("Must be a valid URL")
  .refine((u) => /^https?:\/\//i.test(u), {
    message: "Only http:// and https:// URLs are allowed",
  });

const optionalSafeUrl = z
  .string()
  .trim()
  .refine((u) => u === "" || /^https?:\/\//i.test(u), {
    message: "Only http:// and https:// URLs are allowed",
  });

const slugField = z
  .string()
  .trim()
  .min(2, "Slug must be at least 2 characters")
  .max(100)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must use lowercase letters, numbers and hyphens");

export const CATEGORY_IDS = [
  "vision",
  "hearing",
  "mobility",
  "communication",
  "cognitive",
  "daily-life",
] as const;

export const PUBLICATION_STATUSES = [
  "draft",
  "fact_check",
  "editorial_approval",
  "published",
  "needs_review",
  "archived",
] as const;

export const TECH_TYPES = ["low-tech", "non-electronic", "digital", "advanced"] as const;
export const COST_TIERS = [
  "free-or-open",
  "low-cost",
  "moderate",
  "high-cost-or-funded",
  "varies-unverified",
] as const;

export const cmsTechnologyUpsertSchema = z.object({
  slug: slugField,
  name: z.string().trim().min(2).max(140),
  shortDefinition: z.string().trim().min(10).max(500),
  primaryCategory: z.enum(CATEGORY_IDS),
  categories: z.array(z.enum(CATEGORY_IDS)).min(1),
  techType: z.enum(TECH_TYPES),
  whatItDoes: z.string().trim().min(10).max(2000),
  howItWorks: z.string().trim().min(10).max(2000),
  functionalNeeds: z.array(z.string().trim().min(1).max(300)).min(1),
  whoFindsUseful: z.array(z.string().trim().min(1).max(300)).min(1),
  mainFeatures: z.array(z.string().trim().min(1).max(300)).min(1),
  practicalBenefits: z.array(z.string().trim().min(1).max(300)).min(1),
  limitations: z.array(z.string().trim().min(1).max(300)).min(1),
  typesAndVariations: z.array(z.string().trim().min(1).max(300)).min(1),
  trainingMaintenance: z.string().trim().min(5).max(1500),
  compatibility: z.string().trim().max(1000).default(""),
  accessAffordability: z.string().trim().min(5).max(1500),
  costTier: z.enum(COST_TIERS),
  availabilityNote: z.string().trim().max(600).default(""),
  questionsToAsk: z.array(z.string().trim().min(1).max(300)).min(1),
  relatedSlugs: z.array(z.string().trim().min(1).max(100)).default([]),
  referenceIds: z.array(z.string().trim().min(1).max(80)).default([]),
  diagramKind: z.string().trim().max(60).default("workflow"),
  mediaAlt: z.string().trim().max(300).default(""),
  mediaCaption: z.string().trim().max(300).default(""),
  mediaUrl: optionalSafeUrl.default(""),
  lastVerifiedDate: z.string().trim().min(4).max(32),
  nextReviewDate: z.string().trim().min(4).max(32),
  featured: z.boolean().default(false),
});

const articleSectionSchema = z.object({
  heading: z.string().trim().min(2).max(200),
  paragraphs: z.array(z.string().trim().min(1).max(4000)).min(1),
  bullets: z.array(z.string().trim().min(1).max(1000)).optional(),
  callout: z
    .object({
      title: z.string().trim().min(1).max(160),
      body: z.string().trim().min(1).max(1500),
    })
    .optional(),
});

export const cmsArticleUpsertSchema = z.object({
  slug: slugField,
  title: z.string().trim().min(4).max(200),
  section: z.enum(["assistive-technology", "disability-awareness"]),
  topicCategory: z.string().trim().min(2).max(80),
  summary: z.string().trim().min(10).max(600),
  bodySections: z.array(articleSectionSchema).min(1),
  keyTakeaways: z.array(z.string().trim().min(1).max(400)).min(1),
  referenceIds: z.array(z.string().trim().min(1).max(80)).default([]),
  language: z.enum(LOCALES).default("en"),
  lastVerifiedDate: z.string().trim().min(4).max(32),
  nextReviewDate: z.string().trim().min(4).max(32),
  featured: z.boolean().default(false),
});

export const cmsResourceUpsertSchema = z.object({
  slug: slugField,
  name: z.string().trim().min(3).max(200),
  shortName: z.string().trim().max(60).default(""),
  organisation: z.string().trim().min(2).max(200),
  geographicScope: z.string().trim().min(2).max(100).default("India"),
  resourceKind: z.enum([
    "law",
    "scheme",
    "portal",
    "institution",
    "campaign",
    "international-guideline",
  ]),
  whatItIs: z.string().trim().min(10).max(2000),
  purpose: z.string().trim().min(10).max(2000),
  eligibility: z.string().trim().max(2000).default(""),
  applicationProcess: z.string().trim().max(2000).default(""),
  requiredDocuments: z.array(z.string().trim().min(1).max(300)).default([]),
  officialUrl: safeHttpUrl,
  referenceIds: z.array(z.string().trim().min(1).max(80)).default([]),
  lastVerifiedDate: z.string().trim().min(4).max(32),
  nextReviewDate: z.string().trim().min(4).max(32),
});

export const cmsCampaignUpsertSchema = z.object({
  slug: slugField,
  title: z.string().trim().min(3).max(180),
  observanceType: z.enum(["campaign", "observance", "initiative", "event"]),
  organiser: z.string().trim().min(2).max(160),
  dateWindow: z.string().trim().min(2).max(160),
  location: z.string().trim().min(2).max(160).default("Online / India"),
  summary: z.string().trim().min(10).max(2000),
  howToParticipate: z.string().trim().max(1500).default(""),
  officialUrl: optionalSafeUrl.default(""),
  isVerifiedActive: z.boolean().default(false),
  referenceIds: z.array(z.string().trim().min(1).max(80)).default([]),
  lastVerifiedDate: z.string().trim().min(4).max(32),
  nextReviewDate: z.string().trim().min(4).max(32),
});

export const cmsReferenceUpsertSchema = z.object({
  id: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9_]+$/i, "Reference ID must be alphanumeric/underscore")
    .optional(),
  title: z.string().trim().min(3).max(240),
  publishingOrganisation: z.string().trim().min(2).max(200),
  url: safeHttpUrl,
  publicationDate: z.string().trim().max(40).default(""),
  lastAccessedDate: z.string().trim().min(4).max(32),
  lastVerifiedDate: z.string().trim().min(4).max(32),
  notes: z.string().trim().max(1000).default(""),
});

export const cmsWorkflowTransitionSchema = z.object({
  entityType: z.enum(["technology", "article", "resource", "campaign"]),
  entityId: z.string().trim().min(1).max(100),
  toStatus: z.enum(PUBLICATION_STATUSES),
  outcome: z.string().trim().min(3).max(400),
  changesMade: z.string().trim().max(1500).default(""),
  nextReviewDate: z.string().trim().min(4).max(32).optional(),
});

export const contentFeedbackCreateSchema = z.object({
  entityType: z.enum(["technology", "article", "resource", "campaign", "general"]),
  entitySlug: z.string().trim().max(120).default(""),
  feedbackCategory: z.enum([
    "accuracy",
    "accessibility",
    "clarity",
    "outdated-link",
    "suggestion",
  ]),
  message: z.string().trim().min(5, "Please describe your feedback (at least 5 characters)").max(2000),
});

export const contentFeedbackModerateSchema = z.object({
  moderationStatus: z.enum(["pending", "reviewed", "resolved", "dismissed"]),
  moderatorNote: z.string().trim().max(1000).optional(),
});
