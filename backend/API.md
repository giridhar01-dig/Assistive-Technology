# AccessBridge API Reference (Phase 2)

Base URL: `http://localhost:4000/api/v1`  
Docs (AI service): `http://localhost:8000/docs` (OpenAPI)

## Conventions

**Success envelope**

```json
{ "data": { ... } }
```

**Error envelope** (never contains stack traces or secrets)

```json
{ "error": { "code": "validation_error", "message": "Invalid request body", "fields": { "title": "Title is required" } } }
```

**Authentication** — `Authorization: Bearer <accessToken>` on every  
protected route. Tokens are JWTs (HS256) issued at register/login,  
expire per `JWT_EXPIRES_IN` (default 24 h) and are revoked on logout  
(denylist until natural expiry). Identity always comes from the  
verified token — client-supplied user ids are never trusted.

**Status codes** — 200/201 success · 400 validation · 401 no/invalid  
session · 403 role forbidden · 404 not found or not owned (no  
existence leak) · 409 conflict/invalid job state · 413 file too large  
· 415 unsupported file type · 429 rate limited · 500 unexpected ·  
502/504 AI provider problems.

**Rate limiting** — general: 300 req/15 min per IP; auth endpoints:  
30 req/15 min (configurable via env).

---

## Auth — `/auth`

| Method | Path | Auth | Body / notes |
| --- | --- | --- | --- |
| POST | `/register` | – | `{ displayName, email, password }` → 201 `Session` |
| POST | `/login` | – | `{ email, password }` → 200 `Session` |
| POST | `/logout` | ✓ | revokes the presented token |
| GET | `/session` | – | verifies bearer token → `Session \| null` |
| POST | `/password-reset` | – | `{ email }` → neutral message (no email probing) |

`Session = { user: Profile, accessToken, expiresAt }`

## Users — `/users`

| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| GET | `/me` | ✓ | profile |
| PATCH | `/me` | ✓ | `{ displayName?, preferredLocale?, onboarded? }` |
| GET | `/me/preferences` | ✓ | accessibility preferences |
| PATCH | `/me/preferences` | ✓ | partial update, `textScale ∈ [0.5, 2]` |

## Vision — `/vision`

| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| POST | `/upload` | ✓ | multipart `file` (png/jpeg/webp or pdf/txt ≤ 10 MB) |
| POST | `/describe` | ✓ | `{ fileId }` → job (image description) |
| POST | `/ocr` | ✓ | `{ fileId }` → job (extracted text) |
| POST | `/read` | ✓ | `{ fileId }` → job (PDF read-aloud) |
| GET | `/jobs` | ✓ | vision jobs, newest first |
| GET | `/jobs/:jobId` | ✓ | owned job only |

## Hearing — `/hearing`

| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| POST | `/upload` | ✓ | multipart `file` (mp3/wav/m4a/ogg ≤ 25 MB) |
| POST | `/transcribe` | ✓ | `{ fileId }` → job |
| GET | `/transcripts` | ✓ | transcription jobs |
| GET | `/transcripts/:jobId` | ✓ | owned transcript only |

## Communication — `/communication`

| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| GET/POST | `/boards` | ✓ | list / create `{ title, language? }` |
| GET/PATCH/DELETE | `/boards/:boardId` | ✓ | owner only (404 otherwise) |
| GET/POST | `/boards/:boardId/items` | ✓ | items in position order |
| PATCH/DELETE | `/items/:itemId` | ✓ | owner only |
| GET/POST | `/phrases` | ✓ | saved phrases |
| DELETE | `/phrases/:phraseId` | ✓ | owner only |

## Learning — `/learning`

| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| POST | `/simplify` | ✓ | `{ sourceText, level?, mode?, simulateFailure? }` → job |
| POST | `/summarize` | ✓ | `{ sourceText, sentenceCount?, mode?, simulateFailure? }` → job |
| GET | `/jobs` · `/jobs/:jobId` | ✓ | owned jobs |

`mode: "local"` (default) runs the real local algorithms; `"mock"`  
returns labeled demo output (Phase 1 parity).

## Daily life — `/daily-life`

| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| GET/POST | `/reminders` | ✓ | create `{ title, scheduledAt (ISO), ... }` |
| PATCH/DELETE | `/reminders/:reminderId` | ✓ | owner only |

## Jobs — `/jobs` (cross-module)

| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| GET | `/?module=&limit=` | ✓ | own jobs |
| GET | `/:jobId` | ✓ | poll status/result |
| POST | `/:jobId/cancel` | ✓ | 409 if already terminal |

**Job lifecycle:** `pending → processing → completed | failed | cancelled`.  
`result = { text, meta?, provider }`, `errorCode` ∈  
`ai_timeout | ai_provider_error | invalid_ai_response | ai_unavailable | internal_error`.

## General — `/`

| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| GET | `/health` | – | status, auth provider, AI URL |
| GET | `/activity?module=&limit=` | ✓ | own history |
| DELETE | `/activity/:activityId` | ✓ | owner only |
| DELETE | `/activity` | ✓ | clear own history |
| POST | `/feedback` | ✓ | `{ module, rating (1-5), comment? }` |
| POST | `/contact` | – | `{ name, email, subject, message }` |
| GET | `/admin/stats` | admin | role-based example route |
| GET | `/admin/backup-status` | admin | honest backup status — `verified` is always `false` without proof (see docs/BACKUPS.md) |
| POST | `/dev/reset-demo` | ✓ | dev-only demo data reset |

---

## Persistence & storage (Phase 3)

- `DATABASE_URL` set → PostgreSQL repositories (migrations applied at
  boot, idempotent, tracked in `schema_migrations`); otherwise the
  temporary in-memory store (data lost on restart).
- Uploads go through a storage provider: `STORAGE_PROVIDER=local`
  (temporary disk) or `supabase` (private bucket `accessbridge-uploads`,
  object keys `<userId>/<fileId><ext>`, owner-scoped RLS policies).
- RLS is enabled on every table (migrations/002_rls.sql): role
  `authenticated` only sees `user_id = auth.uid()` rows; the API server
  runs with the service role and also scopes every query by owner.
- Identity: `profiles.id` is the auth subject — FK-enforced to
  `auth.users(id)` when Supabase Auth exists (004_supabase_identity.sql).

## AI service (`http://localhost:8000`)

| Method | Path | Body | Response `data` |
| --- | --- | --- | --- |
| GET | `/health` | – | provider status |
| POST | `/v1/vision/describe` | multipart `file` | `{ text, provider, meta }` |
| POST | `/v1/vision/ocr` | multipart `file` | idem |
| POST | `/v1/vision/read` | multipart `file` | idem |
| POST | `/v1/speech/transcribe` | multipart `file` | idem |
| POST | `/v1/text/simplify` | `{ text, level, mode }` | idem |
| POST | `/v1/text/summarize` | `{ text, sentence_count, mode }` | idem |
| POST | `/v1/text/tts` | `{ text }` | audio bytes (503 if no TTS backend) |

Provider rules:

- **Text** simplify/summarize → real local algorithms  
  (`provider: "local-extractive-v1"`), or labeled demo when `mode:"mock"`.
- **Vision/OCR/STT** → real provider only when `AI_API_KEY` is set;  
  otherwise labeled demo output (`provider: "mock"`, text starts with  
  "Demo output —").
- Failures → `{ error: { code, message } }` with `ai_timeout` (504),  
  `ai_provider_error` (502/503), `invalid_ai_response` (502),  
  `tts_unavailable` (503).
