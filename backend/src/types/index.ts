/**
 * Domain types shared across the backend.
 * Mirrors the frontend contract in src/lib/types.ts (camelCase JSON).
 */

export type Locale = "en" | "hi" | "kn" | "es";
export type ThemePreference = "light" | "dark" | "system";
export type OutputMode = "screen" | "speech" | "both";
export type ContrastMode = "normal" | "high";
export type Role = "user" | "admin";

export type ProcessingStatus =
  | "pending"
  | "processing"
  | "completed"
  | "failed"
  | "cancelled";

export type AssistantModule =
  | "vision"
  | "hearing"
  | "communication"
  | "learning"
  | "hands-free"
  | "daily-life";

export type TaskType =
  | "image-description"
  | "ocr"
  | "pdf-read"
  | "transcription"
  | "simplify"
  | "summarize";

export interface AccessibilityPreferences {
  textScale: number;
  contrastMode: ContrastMode;
  reducedMotion: boolean;
  captionsEnabled: boolean;
  preferredLanguage: Locale;
  outputMode: OutputMode;
  speechRate: number;
}

export interface Profile {
  id: string;
  email: string;
  displayName: string;
  preferredLocale: Locale;
  role: Role;
  onboarded: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Session {
  user: Profile;
  accessToken: string;
  expiresAt: string;
}

export interface UserRecord {
  id: string;
  email: string;
  /** Hashed credential (local dev provider) or Supabase auth subject. */
  passwordHash?: string;
  profile: Profile;
  preferences: AccessibilityPreferences;
}

export interface UploadedFile {
  id: string;
  userId: string;
  originalName: string;
  storagePath: string;
  mimeType: string;
  sizeBytes: number;
  processingStatus: ProcessingStatus;
  createdAt: string;
}

export interface AiJobResult {
  text: string;
  meta?: Record<string, unknown>;
  provider: string;
}

export interface AiJob {
  id: string;
  userId: string;
  fileId?: string;
  module: AssistantModule;
  taskType: TaskType;
  status: ProcessingStatus;
  inputOptions: Record<string, unknown>;
  result: AiJobResult | null;
  errorCode: string | null;
  createdAt: string;
  completedAt: string | null;
}

export interface CommunicationBoard {
  id: string;
  userId: string;
  title: string;
  language: Locale;
  createdAt: string;
}

export interface BoardItem {
  id: string;
  boardId: string;
  userId: string;
  label: string;
  spokenText: string;
  symbol: string;
  position: number;
}

export interface SavedPhrase {
  id: string;
  userId: string;
  phrase: string;
  category: string;
  createdAt: string;
}

export interface Reminder {
  id: string;
  userId: string;
  title: string;
  description: string;
  scheduledAt: string;
  timezone: string;
  isCompleted: boolean;
}

export interface Feedback {
  id: string;
  userId: string;
  module: AssistantModule | "general";
  rating: number;
  comment: string;
  createdAt: string;
}

export interface ActivityEntry {
  id: string;
  userId: string;
  module: AssistantModule | "general";
  action: string;
  detail: string;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

/* -------------------------------------------------------------------------- */
/*  Assistive Technology Hub, Disability Awareness Centre & CMS               */
/* -------------------------------------------------------------------------- */

export type PublicationStatus =
  | "draft"
  | "fact_check"
  | "editorial_approval"
  | "published"
  | "needs_review"
  | "archived";

export type TechType = "low-tech" | "non-electronic" | "digital" | "advanced";

export type CostTier =
  | "free-or-open"
  | "low-cost"
  | "moderate"
  | "high-cost-or-funded"
  | "varies-unverified";

export type KnowledgeCategoryId =
  | "vision"
  | "hearing"
  | "mobility"
  | "communication"
  | "cognitive"
  | "daily-life";

export interface KnowledgeCategory {
  id: string;
  slug: string;
  name: string;
  description: string;
  icon: string;
  parentId?: string | null;
  domain: "assistive-technology" | "awareness";
  sortOrder: number;
}

export interface ResearchReference {
  id: string;
  title: string;
  publishingOrganisation: string;
  url: string;
  publicationDate: string;
  lastAccessedDate: string;
  lastVerifiedDate: string;
  notes: string;
}

export interface AssistiveTechnology {
  id: string;
  slug: string;
  name: string;
  shortDefinition: string;
  primaryCategory: KnowledgeCategoryId;
  categories: KnowledgeCategoryId[];
  techType: TechType;
  whatItDoes: string;
  howItWorks: string;
  functionalNeeds: string[];
  whoFindsUseful: string[];
  mainFeatures: string[];
  practicalBenefits: string[];
  limitations: string[];
  typesAndVariations: string[];
  trainingMaintenance: string;
  compatibility: string;
  accessAffordability: string;
  costTier: CostTier;
  availabilityNote: string;
  questionsToAsk: string[];
  relatedSlugs: string[];
  referenceIds: string[];
  diagramKind: string;
  mediaAlt: string;
  mediaCaption: string;
  mediaUrl: string;
  publicationStatus: PublicationStatus;
  lastVerifiedDate: string;
  nextReviewDate: string;
  reviewedBy: string;
  featured: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ArticleSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  callout?: {
    title: string;
    body: string;
  };
}

export interface EducationalArticle {
  id: string;
  slug: string;
  title: string;
  section: "assistive-technology" | "disability-awareness";
  topicCategory: string;
  summary: string;
  bodySections: ArticleSection[];
  keyTakeaways: string[];
  referenceIds: string[];
  language: Locale;
  publicationStatus: PublicationStatus;
  lastVerifiedDate: string;
  nextReviewDate: string;
  reviewedBy: string;
  featured: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface GovernmentResource {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  organisation: string;
  geographicScope: string;
  resourceKind:
    | "law"
    | "scheme"
    | "portal"
    | "institution"
    | "campaign"
    | "international-guideline";
  whatItIs: string;
  purpose: string;
  eligibility: string;
  applicationProcess: string;
  requiredDocuments: string[];
  officialUrl: string;
  referenceIds: string[];
  publicationStatus: PublicationStatus;
  lastVerifiedDate: string;
  nextReviewDate: string;
  reviewedBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface AwarenessCampaign {
  id: string;
  slug: string;
  title: string;
  observanceType: "campaign" | "observance" | "initiative" | "event";
  organiser: string;
  dateWindow: string;
  location: string;
  summary: string;
  howToParticipate: string;
  officialUrl: string;
  isVerifiedActive: boolean;
  referenceIds: string[];
  publicationStatus: PublicationStatus;
  lastVerifiedDate: string;
  nextReviewDate: string;
  reviewedBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface ContentReviewRecord {
  id: string;
  entityType: "technology" | "article" | "resource" | "campaign";
  entityId: string;
  reviewerId: string | null;
  reviewerName: string;
  fromStatus: PublicationStatus;
  toStatus: PublicationStatus;
  outcome: string;
  changesMade: string;
  nextReviewDate: string;
  createdAt: string;
}

export interface ContentFeedback {
  id: string;
  entityType: "technology" | "article" | "resource" | "campaign" | "general";
  entitySlug: string;
  feedbackCategory: "accuracy" | "accessibility" | "clarity" | "outdated-link" | "suggestion";
  message: string;
  moderationStatus: "pending" | "reviewed" | "resolved" | "dismissed";
  moderatorNote: string;
  createdAt: string;
}
