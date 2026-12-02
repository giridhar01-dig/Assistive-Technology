# AccessBridge AI — Entity Relationship Diagram (Phase 3)

PostgreSQL / Supabase schema. Migrations: `backend/migrations/001_schema.sql`
(+ `002_rls.sql`, `003_storage.sql`, `004_supabase_identity.sql`).

## Mermaid

```mermaid
erDiagram
    profiles ||--o| accessibility_preferences : "has 1:1"
    profiles ||--o{ uploaded_files : owns
    profiles ||--o{ ai_jobs : owns
    profiles ||--o{ communication_boards : owns
    communication_boards ||--o{ board_items : contains
    profiles ||--o{ board_items : owns
    profiles ||--o{ saved_phrases : owns
    profiles ||--o{ reminders : owns
    profiles ||--o{ feedback : owns
    profiles ||--o{ activity_history : owns
    uploaded_files ||--o{ ai_jobs : "referenced by (on delete set null)"

    profiles {
        text id PK "auth subject id (Supabase auth.users.id when Supabase Auth)"
        text email UK
        text display_name
        text preferred_locale "en|hi|kn|es"
        text role "user|admin"
        boolean onboarded
        text password_hash "local dev provider only; NULL under Supabase Auth"
        timestamptz created_at
        timestamptz updated_at
    }
    accessibility_preferences {
        text user_id PK_FK
        float text_scale "0.5–2"
        text contrast_mode "normal|high"
        boolean reduced_motion
        boolean captions_enabled
        text preferred_language
        text output_mode "screen|speech|both"
        float speech_rate "0.5–2"
    }
    uploaded_files {
        text id PK
        text user_id FK
        text original_name
        text storage_path "local path or private-bucket object key"
        text mime_type
        bigint size_bytes
        text processing_status "pending|processing|completed|failed|cancelled"
        timestamptz created_at
    }
    ai_jobs {
        text id PK
        text user_id FK
        text file_id FK "nullable"
        text module "vision|hearing|communication|learning|hands-free|daily-life"
        text task_type "image-description|ocr|pdf-read|transcription|simplify|summarize"
        text status "pending|processing|completed|failed|cancelled"
        jsonb input_options
        jsonb result "{text, meta, provider}"
        text error_code
        timestamptz created_at
        timestamptz completed_at
    }
    communication_boards {
        text id PK
        text user_id FK
        text title
        text language
        timestamptz created_at
    }
    board_items {
        text id PK
        text board_id FK "cascade delete"
        text user_id FK
        text label
        text spoken_text
        text symbol
        int position
        timestamptz created_at
    }
    saved_phrases {
        text id PK
        text user_id FK
        text phrase
        text category
        timestamptz created_at
    }
    reminders {
        text id PK
        text user_id FK
        text title
        text description
        timestamptz scheduled_at
        text timezone
        boolean is_completed
        timestamptz created_at
    }
    feedback {
        text id PK
        text user_id FK
        text module
        int rating "1–5"
        text comment
        timestamptz created_at
    }
    activity_history {
        text id PK
        text user_id FK
        text module
        text action
        text detail
        timestamptz created_at
    }
```

`contact_messages` (public contact-form submissions: id, name, email,
subject, message, created_at) has **no user_id** — written only by the
API server; RLS enabled with no authenticated policies.

`schema_migrations` (name, applied_at) tracks applied migration files.

## ASCII overview

```
 profiles (id = auth subject)
   │
   ├─1:1─ accessibility_preferences (user_id PK/FK)
   │
   ├─1:N─ uploaded_files ──────┐ (file_id, ON DELETE SET NULL)
   │                           ▼
   ├─1:N─ ai_jobs ◄────────────┘   result/jsonb, status lifecycle
   │
   ├─1:N─ communication_boards ─1:N─ board_items (board_id CASCADE)
   │
   ├─1:N─ saved_phrases
   ├─1:N─ reminders
   ├─1:N─ feedback
   └─1:N─ activity_history

 contact_messages   (no owner — public form, service-role writes only)
 schema_migrations  (bookkeeping, service-role only)
```

## Key rules

- **Identity**: `profiles.id` is the authentication subject — the Supabase
  Auth `auth.users.id` when Supabase Auth is primary (enforced by FK in
  `004_supabase_identity.sql`), or the local dev id otherwise.
- **Deletion**: all user-owned tables `ON DELETE CASCADE` from `profiles`;
  `ai_jobs.file_id` is `ON DELETE SET NULL`.
- **RLS**: every table has row-level security enabled; role
  `authenticated` sees/writes only `user_id = auth.uid()::text` rows; the
  API server uses the service role **and** scopes every query by owner.
- **Storage**: private bucket `accessbridge-uploads`, object keys
  `<userId>/<fileId><ext>` (owner prefix enforced by storage policies).
