-- =============================================================================
-- 005_knowledge_cms.sql — Assistive Technology Hub, Disability Awareness
-- Centre, Government Resources, Research References & Editorial CMS Workflow.
-- =============================================================================

-- ------------------------------------------------------- knowledge_categories

create table if not exists knowledge_categories (
  id              text primary key,
  slug            text not null unique,
  name            text not null,
  description     text not null,
  icon            text not null default 'book',
  parent_id       text references knowledge_categories(id) on delete set null,
  domain          text not null check (domain in ('assistive-technology', 'awareness')),
  sort_order      integer not null default 0,
  created_at      timestamptz not null default now()
);

-- -------------------------------------------------------- research_references

create table if not exists research_references (
  id                       text primary key,
  title                    text not null,
  publishing_organisation  text not null,
  url                      text not null,
  publication_date         text not null default '',
  last_accessed_date       text not null,
  last_verified_date       text not null,
  notes                    text not null default '',
  created_at               timestamptz not null default now(),
  updated_at               timestamptz not null default now()
);

drop trigger if exists research_references_updated_at on research_references;
create trigger research_references_updated_at
  before update on research_references
  for each row execute function set_updated_at();

-- ----------------------------------------------------- assistive_technologies

create table if not exists assistive_technologies (
  id                      text primary key,
  slug                    text not null unique,
  name                    text not null,
  short_definition        text not null,
  primary_category        text not null references knowledge_categories(id),
  categories              text[] not null default '{}',
  tech_type               text not null check (tech_type in ('low-tech', 'non-electronic', 'digital', 'advanced')),
  what_it_does            text not null,
  how_it_works            text not null,
  functional_needs        text[] not null default '{}',
  who_finds_useful        text[] not null default '{}',
  main_features           text[] not null default '{}',
  practical_benefits      text[] not null default '{}',
  limitations             text[] not null default '{}',
  types_and_variations    text[] not null default '{}',
  training_maintenance    text not null,
  compatibility           text not null default '',
  access_affordability    text not null,
  cost_tier               text not null check (cost_tier in ('free-or-open', 'low-cost', 'moderate', 'high-cost-or-funded', 'varies-unverified')),
  availability_note       text not null default '',
  questions_to_ask        text[] not null default '{}',
  related_slugs           text[] not null default '{}',
  reference_ids           text[] not null default '{}',
  diagram_kind            text not null default 'workflow',
  media_alt               text not null default '',
  media_caption           text not null default '',
  media_url               text not null default '',
  publication_status      text not null default 'draft'
                          check (publication_status in ('draft', 'fact_check', 'editorial_approval', 'published', 'needs_review', 'archived')),
  last_verified_date      text not null,
  next_review_date        text not null,
  reviewed_by             text not null default '',
  featured                boolean not null default false,
  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now()
);

create index if not exists assistive_tech_status_idx
  on assistive_technologies (publication_status, primary_category);

drop trigger if exists assistive_technologies_updated_at on assistive_technologies;
create trigger assistive_technologies_updated_at
  before update on assistive_technologies
  for each row execute function set_updated_at();

-- ------------------------------------------------------- educational_articles

create table if not exists educational_articles (
  id                  text primary key,
  slug                text not null unique,
  title               text not null,
  section             text not null check (section in ('assistive-technology', 'disability-awareness')),
  topic_category      text not null,
  summary             text not null,
  body_sections       jsonb not null default '[]'::jsonb,
  key_takeaways       text[] not null default '{}',
  reference_ids       text[] not null default '{}',
  language            text not null default 'en',
  publication_status  text not null default 'draft'
                      check (publication_status in ('draft', 'fact_check', 'editorial_approval', 'published', 'needs_review', 'archived')),
  last_verified_date  text not null,
  next_review_date    text not null,
  reviewed_by         text not null default '',
  featured            boolean not null default false,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

create index if not exists educational_articles_section_idx
  on educational_articles (section, publication_status);

drop trigger if exists educational_articles_updated_at on educational_articles;
create trigger educational_articles_updated_at
  before update on educational_articles
  for each row execute function set_updated_at();

-- ------------------------------------------------------- government_resources

create table if not exists government_resources (
  id                    text primary key,
  slug                  text not null unique,
  name                  text not null,
  short_name            text not null default '',
  organisation          text not null,
  geographic_scope      text not null default 'India',
  resource_kind         text not null check (resource_kind in ('law', 'scheme', 'portal', 'institution', 'campaign', 'international-guideline')),
  what_it_is            text not null,
  purpose               text not null,
  eligibility           text not null default '',
  application_process   text not null default '',
  required_documents    text[] not null default '{}',
  official_url          text not null,
  reference_ids         text[] not null default '{}',
  publication_status    text not null default 'draft'
                        check (publication_status in ('draft', 'fact_check', 'editorial_approval', 'published', 'needs_review', 'archived')),
  last_verified_date    text not null,
  next_review_date      text not null,
  reviewed_by           text not null default '',
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

create index if not exists government_resources_status_idx
  on government_resources (publication_status, geographic_scope);

drop trigger if exists government_resources_updated_at on government_resources;
create trigger government_resources_updated_at
  before update on government_resources
  for each row execute function set_updated_at();

-- -------------------------------------------------------- awareness_campaigns

create table if not exists awareness_campaigns (
  id                  text primary key,
  slug                text not null unique,
  title               text not null,
  observance_type     text not null check (observance_type in ('campaign', 'observance', 'initiative', 'event')),
  organiser           text not null,
  date_window         text not null,
  location            text not null default 'Online / India',
  summary             text not null,
  how_to_participate  text not null default '',
  official_url        text not null default '',
  is_verified_active  boolean not null default false,
  reference_ids       text[] not null default '{}',
  publication_status  text not null default 'draft'
                      check (publication_status in ('draft', 'fact_check', 'editorial_approval', 'published', 'needs_review', 'archived')),
  last_verified_date  text not null,
  next_review_date    text not null,
  reviewed_by         text not null default '',
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

drop trigger if exists awareness_campaigns_updated_at on awareness_campaigns;
create trigger awareness_campaigns_updated_at
  before update on awareness_campaigns
  for each row execute function set_updated_at();

-- ------------------------------------------------------------ content_reviews

create table if not exists content_reviews (
  id               text primary key,
  entity_type      text not null check (entity_type in ('technology', 'article', 'resource', 'campaign')),
  entity_id        text not null,
  reviewer_id      text references profiles(id) on delete set null,
  reviewer_name    text not null,
  from_status      text not null,
  to_status        text not null,
  outcome          text not null,
  changes_made     text not null default '',
  next_review_date text not null default '',
  created_at       timestamptz not null default now()
);

create index if not exists content_reviews_entity_idx
  on content_reviews (entity_type, entity_id, created_at desc);

-- ----------------------------------------------------------- content_feedback

create table if not exists content_feedback (
  id                 text primary key,
  entity_type        text not null check (entity_type in ('technology', 'article', 'resource', 'campaign', 'general')),
  entity_slug        text not null default '',
  feedback_category  text not null check (feedback_category in ('accuracy', 'accessibility', 'clarity', 'outdated-link', 'suggestion')),
  message            text not null,
  moderation_status  text not null default 'pending'
                     check (moderation_status in ('pending', 'reviewed', 'resolved', 'dismissed')),
  moderator_note     text not null default '',
  created_at         timestamptz not null default now()
);

create index if not exists content_feedback_status_idx
  on content_feedback (moderation_status, created_at desc);
