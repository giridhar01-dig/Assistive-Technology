-- =============================================================================
-- 001_schema.sql — AccessBridge core schema (PostgreSQL / Supabase).
--
-- Identity: profiles.id IS the authentication subject id — the Supabase
-- Auth user id when Supabase Auth is primary (see 004_supabase_identity.sql),
-- or the local provider id (usr_…) in development.
-- All user-owned tables carry user_id → profiles(id) ON DELETE CASCADE.
-- =============================================================================

create extension if not exists pgcrypto;

create table if not exists schema_migrations (
  name        text primary key,
  applied_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------- profiles

create table if not exists profiles (
  id               text primary key,
  email            text not null unique,
  display_name     text not null,
  preferred_locale text not null default 'en',
  role             text not null default 'user' check (role in ('user', 'admin')),
  onboarded        boolean not null default false,
  -- Local development auth provider only (scrypt hash); NULL when Supabase
  -- Auth stores credentials. Never used when Supabase Auth is primary.
  password_hash    text,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create or replace function set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_updated_at on profiles;
create trigger profiles_updated_at
  before update on profiles
  for each row execute function set_updated_at();

-- -------------------------------------------------- accessibility_preferences

create table if not exists accessibility_preferences (
  user_id            text primary key references profiles(id) on delete cascade,
  text_scale         double precision not null default 1
                     check (text_scale between 0.5 and 2),
  contrast_mode      text not null default 'normal'
                     check (contrast_mode in ('normal', 'high')),
  reduced_motion     boolean not null default false,
  captions_enabled   boolean not null default true,
  preferred_language text not null default 'en',
  output_mode        text not null default 'both'
                     check (output_mode in ('screen', 'speech', 'both')),
  speech_rate        double precision not null default 1
                     check (speech_rate between 0.5 and 2)
);

-- -------------------------------------------------------------- uploaded_files

create table if not exists uploaded_files (
  id                text primary key,
  user_id           text not null references profiles(id) on delete cascade,
  original_name     text not null,
  storage_path      text not null,
  mime_type         text not null,
  size_bytes        bigint not null check (size_bytes > 0),
  processing_status text not null default 'pending'
                    check (processing_status in
                           ('pending', 'processing', 'completed', 'failed', 'cancelled')),
  created_at        timestamptz not null default now()
);

create index if not exists uploaded_files_user_idx
  on uploaded_files (user_id, created_at desc);

-- ------------------------------------------------------------------- ai_jobs

create table if not exists ai_jobs (
  id            text primary key,
  user_id       text not null references profiles(id) on delete cascade,
  file_id       text references uploaded_files(id) on delete set null,
  module        text not null check (module in
                ('vision', 'hearing', 'communication', 'learning', 'hands-free', 'daily-life')),
  task_type     text not null check (task_type in
                ('image-description', 'ocr', 'pdf-read', 'transcription', 'simplify', 'summarize')),
  status        text not null default 'pending'
                check (status in ('pending', 'processing', 'completed', 'failed', 'cancelled')),
  input_options jsonb not null default '{}'::jsonb,
  result        jsonb,
  error_code    text,
  created_at    timestamptz not null default now(),
  completed_at  timestamptz
);

create index if not exists ai_jobs_user_created_idx
  on ai_jobs (user_id, created_at desc);
create index if not exists ai_jobs_user_module_idx
  on ai_jobs (user_id, module, created_at desc);

-- ------------------------------------------------------- communication_boards

create table if not exists communication_boards (
  id         text primary key,
  user_id    text not null references profiles(id) on delete cascade,
  title      text not null,
  language   text not null default 'en',
  created_at timestamptz not null default now()
);

create index if not exists communication_boards_user_idx
  on communication_boards (user_id, created_at desc);

-- --------------------------------------------------------------- board_items

create table if not exists board_items (
  id          text primary key,
  board_id    text not null references communication_boards(id) on delete cascade,
  user_id     text not null references profiles(id) on delete cascade,
  label       text not null,
  spoken_text text not null,
  symbol      text not null,
  position    integer not null check (position >= 1),
  created_at  timestamptz not null default now()
);

create index if not exists board_items_board_idx
  on board_items (board_id, position);

-- --------------------------------------------------------------- saved_phrases

create table if not exists saved_phrases (
  id         text primary key,
  user_id    text not null references profiles(id) on delete cascade,
  phrase     text not null,
  category   text not null,
  created_at timestamptz not null default now()
);

create index if not exists saved_phrases_user_idx
  on saved_phrases (user_id, created_at desc);

-- ----------------------------------------------------------------- reminders

create table if not exists reminders (
  id           text primary key,
  user_id      text not null references profiles(id) on delete cascade,
  title        text not null,
  description  text not null default '',
  scheduled_at timestamptz not null,
  timezone     text not null default 'Asia/Kolkata',
  is_completed boolean not null default false,
  created_at   timestamptz not null default now()
);

create index if not exists reminders_user_sched_idx
  on reminders (user_id, scheduled_at);

-- ------------------------------------------------------------------ feedback

create table if not exists feedback (
  id         text primary key,
  user_id    text not null references profiles(id) on delete cascade,
  module     text not null check (module in
             ('vision', 'hearing', 'communication', 'learning', 'hands-free', 'daily-life', 'general')),
  rating     integer not null check (rating between 1 and 5),
  comment    text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists feedback_user_idx
  on feedback (user_id, created_at desc);

-- ----------------------------------------------------------- activity_history

create table if not exists activity_history (
  id         text primary key,
  user_id    text not null references profiles(id) on delete cascade,
  module     text not null check (module in
             ('vision', 'hearing', 'communication', 'learning', 'hands-free', 'daily-life', 'general')),
  action     text not null,
  detail     text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists activity_history_user_idx
  on activity_history (user_id, created_at desc);
create index if not exists activity_history_user_module_idx
  on activity_history (user_id, module, created_at desc);

-- ---------------------------------------------------------- contact_messages
-- Public contact form submissions (no user_id): written only through the
-- API server (service role); no authenticated-row policies.

create table if not exists contact_messages (
  id         text primary key,
  name       text not null,
  email      text not null,
  subject    text not null,
  message    text not null,
  created_at timestamptz not null default now()
);
