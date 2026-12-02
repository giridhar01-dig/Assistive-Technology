# AccessBridge AI

**One Platform. Multiple Abilities. Equal Access.**

An AI-powered assistive-technology platform that helps people with visual,
hearing, speech, mobility and cognitive/learning disabilities access digital
information, communicate and perform everyday tasks.

> **Status: Phase 4 implemented and locally verified; live Supabase and
> production deployment remain unverified.** The
> repository contains the frontend, an Express/TypeScript REST API
> (`backend/`), a FastAPI AI service (`ai-service/`) and a PostgreSQL
> schema with migrations, RLS and private object storage
> (`backend/migrations/`, `docs/`). The frontend runs against the real
> API when `NEXT_PUBLIC_API_URL` is set (with `DATABASE_URL` for
> persistence), and falls back to the Phase 1 browser demo otherwise.
> See `SECURITY.md` for verified checks and important deployment limitations.

---

## Quick start

Three processes (frontend · API · AI service):

```bash
# 1. AI service (Python 3.11+)
cd ai-service
pip install -r requirements.txt
python3 -m uvicorn app.main:app --port 8000

# 2. Backend API (Node 20+)
cd backend
npm install
cp .env.example .env         # fill JWT_SECRET in production
npm run dev                  # http://localhost:4000

# 3. Frontend
npm install
cp .env.local.example .env.local   # set NEXT_PUBLIC_API_URL=http://localhost:4000
npm run dev                   # http://localhost:3000
```

Leave `NEXT_PUBLIC_API_URL` empty to run the frontend against the
browser-local demo (no backend needed).

The hosted local preview can instead run the real API and local AI service
behind `scripts/preview-proxy.cjs` on port 4000 (the frontend is built with
`NEXT_PUBLIC_API_URL=/preview-api`). If `DATABASE_URL` is absent, the API uses
in-memory storage: accounts, reminders, boards and other records disappear
when the API restarts. Vision/OCR and speech-to-text return labelled demo
results without a configured provider. The HTTP hearing API does not currently
support language, speaker-label or timestamp controls. Preview end-to-end
checks: `PLAYWRIGHT_BROWSERS_PATH=$PWD/.pw-browsers npx playwright test --config playwright.preview.config.ts`.

**Demo account (seeded, including as admin in production mode):**
Never expose this configuration to real users; see `SECURITY.md`.

| Field    | Value                   |
| -------- | ----------------------- |
| Email    | `demo@accessbridge.ai`  |
| Password | `Demo1234!`             |

New registrations start empty and are routed through the accessibility
onboarding wizard.

## Verification commands

```bash
# Frontend
npm run lint && npm run typecheck && npm test && npm run build
npm run verify                                    # all four in sequence

# Backend API
cd backend && npm run lint && npm run typecheck && npm test && npm run build

# Database migrations (requires DATABASE_URL)
cd backend && npm run db:migrate

# AI service
cd ai-service && python3 -m pytest tests/ -q

# Backup verification (see docs/BACKUPS.md)
DATABASE_URL=postgres://… ./scripts/verify-backup.sh
```

Phase 4 results: frontend 91 tests · backend 101 tests (incl. live
Express↔FastAPI integration and real-PostgreSQL/RLS integration) ·
AI service 26 tests — all green.

---

## Architecture

```
├── src/                       # Next.js frontend (Phase 1 + Phase 2 client)
│   ├── app/                   # App Router: (public) + (app) route groups
│   ├── components/            # ui/, layout/, forms/, views/, auth-guard
│   ├── contexts/              # accessibility, auth, toast
│   └── lib/
│       ├── api/
│       │   ├── client.ts      # ★ Selector: HTTP when NEXT_PUBLIC_API_URL set
│       │   ├── http-client.ts # ★ Phase 2 fetch client (same interface)
│       │   ├── mock-client.ts # localStorage demo fallback (Phase 1)
│       │   ├── errors.ts      # shared ApiFailure (both clients)
│       │   └── mock-db.ts     # localStorage store (demo only)
│       ├── ai/local-text.ts   # Real extractive summarizer + simplifier
│       └── utils/ hooks.ts types.ts
├── backend/                   # Express + TypeScript REST API (Phase 2)
│   └── src/
│       ├── config/            # typed env loading (secrets from env only)
│       ├── middleware/        # auth, validation, rate limit, CORS, logging, errors
│       ├── routes/            # auth, users, vision, hearing, communication,
│       │                      # learning, daily-life, general, jobs
│       ├── controllers/       # request → service → envelope
│       ├── services/          # auth (local|supabase), jobs, files, boards, …
│       ├── repositories/      # interfaces + in-memory (TEMP) + postgres adapters
│       ├── db/                # migration runner (migrations/*.sql)
│       ├── storage/           # local (TEMP) + Supabase private-bucket providers
│       ├── validators/        # zod schemas (body + query)
│       ├── ai/                # AiClient interface + HTTP client (timeouts)
│       ├── utils/ types/      # ApiError, envelopes, jwt, ids, domain types
│       ├── app.ts             # app factory (injectable deps for tests)
│       └── server.ts          # entry point (migrates + seeds at boot)
│   └── migrations/            # 001 schema · 002 RLS · 003 storage · 004 identity
├── docs/                      # ER_DIAGRAM.md · BACKUPS.md
└── scripts/verify-backup.sh   # honest pg_dump verification
└── ai-service/                # FastAPI AI microservice (Phase 2)
    └── app/
        ├── main.py            # /v1 endpoints + /health, error mapping
        ├── schemas.py         # pydantic request/response models
        ├── config.py          # env-driven provider settings (no secrets)
        └── providers/
            ├── text.py        # real local summarize/simplify (ported)
            ├── vision.py      # describe/ocr/read/transcribe providers
            ├── tts.py         # optional server-side TTS (503 if absent)
            └── base.py        # ProviderError codes → HTTP mapping
```

### Key decisions

- **One client interface, two implementations**: every page talks to
  `@/lib/api/client`, which selects `http-client` (Phase 2 REST API) or
  `mock-client` (Phase 1 demo) via `NEXT_PUBLIC_API_URL`. Both throw the
  same `ApiFailure`, so forms/views need no changes. The mock is clearly
  labelled temporary.
- **Repository pattern**: services depend on repository *interfaces*;
  `DATABASE_URL` selects the PostgreSQL adapter (Phase 3, real
  migrations + ownership-scoped SQL), otherwise the TEMPORARY in-memory
  adapter is used. Row Level Security is enabled on every table
  (role `authenticated` sees only `auth.uid()` rows) as defense in depth
  on top of the service-layer ownership checks.
- **Auth provider abstraction**: `LocalAuthProvider` (scrypt + JWT,
  development) vs `SupabaseAuthProvider` (selected automatically when
  `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` are set; unit-tested with a
  faked client — live Supabase remains unverified). Identity always comes from the
  verified bearer token, never from request bodies.
- **Async AI job lifecycle**: `pending → processing → completed | failed |
  cancelled`, race-safe cancellation, stable `errorCode`s for timeouts /
  provider failures / invalid responses. Long-running calls go to the
  FastAPI service through an injectable `AiClient`.
- **Honest AI labelling**: text tasks run **real** local algorithms
  (`provider: local-extractive-v1`); vision/OCR/STT return clearly-labelled
  demo output (`provider: mock`, "Demo output — …") unless `AI_API_KEY` is
  configured; TTS returns a structured 503 when no backend exists.
  Nothing fabricated is presented as real.
- **Design system** (`globals.css`): semantic CSS custom properties with
  light/dark/high-contrast themes and runtime text scaling (85–150%).
- **Server pages, client views**: route `page.tsx` files export per-page
  `Metadata`; interactivity lives in `src/components/views/*-view.tsx`.

---

## API (Phase 2)

Base URL `http://localhost:4000/api/v1` — full reference in
[`backend/API.md`](backend/API.md). Highlights:

- **Auth** — register, login, logout (token revocation), session verify,
  password recovery (neutral response, no account probing)
- **Users** — profile + accessibility preferences (get/update)
- **Vision** — upload image/document, describe / OCR / PDF-read jobs
- **Hearing** — upload audio, transcription jobs
- **Communication** — boards CRUD + items CRUD + saved phrases
- **Learning** — simplify / summarize jobs (real local algorithms)
- **Daily-life** — reminders CRUD
- **General** — activity history (list/delete/clear), feedback, contact,
  health, admin stats (role-gated), dev demo reset
- **Jobs** — cross-module poll + cancel

Conventions: `{ data }` / `{ error: { code, message, fields } }` envelopes,
bearer auth, ownership enforced server-side (foreign resources → 404),
zod validation → 400 with per-field messages, rate limiting (general +
stricter auth tier), helmet + explicit CORS allowlist, request logging
without bodies/tokens, centralized errors (no stack traces to clients).

AI service (`http://localhost:8000`, OpenAPI at `/docs`): vision
describe/ocr/read, speech transcribe, text simplify/summarize, optional
TTS, `/health`.

## Pages (16 routes)

**Public** — Landing · About · Features · Contact · Log in · Create account

**Application** (auth required) — Onboarding wizard · Dashboard ·
Vision · Hearing · Communication · Learning · Hands-Free · Daily-Life ·
Activity history · Settings

Every page implements loading, success, empty and error states with retry.

## Accessibility (target: WCAG 2.2 AA)

- Semantic HTML, single `h1` per page, ordered heading hierarchy
- Skip links, visible `:focus-visible` outlines, keyboard operability
- Accessible forms: labels, `aria-describedby` hints/errors, `role="alert"`
- Focus-trapped modal dialogs (`aria-modal`, Escape, focus restore)
- Dropdown menus with `aria-expanded`, arrow-key navigation
- `aria-live` toast announcements (`role=status`/`alert`)
- Light / dark / high-contrast themes; text scale 85–150%; reduced motion
  (user toggle + OS preference); captions and speech-rate preferences
- Automated axe-core checks in the test suite; manual keyboard testing

## Testing

| Suite | Count | Coverage |
| ----- | ----: | -------- |
| Frontend `validation.test.ts` | 18 | Form validators |
| Frontend `local-text.test.ts` | 9 | Summarize/simplify algorithms |
| Frontend `mock-api.test.ts` | 25 | Auth, CRUD, ownership, jobs, files |
| Frontend `http-client.test.ts` | 11 | Envelopes, ApiFailure mapping, session, routing |
| Frontend `ui-components.test.tsx` | 18 | Components + axe a11y |
| Frontend `forms.test.tsx` | 5 | Contact form + axe |
| Frontend `accessibility-context.test.tsx` | 5 | Prefs persistence/clamping |
| Backend `auth.test.ts` | 15 | Register/login/logout/session/reset/rate-limit |
| Backend `permissions.test.ts` | 11 | Ownership/IDOR, RBAC, forged/expired tokens |
| Backend `ai-jobs.test.ts` | 10 | Job lifecycle, cancel races, module routes |
| Backend `resources.test.ts` | 19 | Boards/items/phrases/reminders/activity/feedback |
| Backend `validation-errors.test.ts` | 15 | Envelopes, files, CORS, 500 hygiene |
| Backend `supabase-auth.test.ts` | 7 | Supabase provider (faked client) |
| Backend `ai-service.integration.test.ts` | 4 | Live Express ↔ FastAPI round-trips |
| Backend `db-integration.test.ts` | 12 | Real PostgreSQL: migrations, RLS, ownership, storage, backup status |
| AI service pytest | 26 | Health, algorithms, demo labelling, errors, TTS |

## Known limitations / temporary implementations

1. **In-memory repositories** — still the default when `DATABASE_URL`
   is unset (zero-setup demo); clearly marked TEMPORARY. With
   `DATABASE_URL` set, the PostgreSQL adapter runs (tested against a real
   PostgreSQL 17).
2. **Supabase not run live** — no Supabase credentials exist in this
   environment. `SupabaseAuthProvider` is unit-tested against a faked
   client; RLS/migrations were verified against local PostgreSQL 17 with
   Supabase-compatible roles/policies (`authenticated`, `auth.uid()`
   shim). Live Supabase project verification is pending credentials.
3. **File storage** — default is local disk (`backend/.data/uploads/`,
   TEMPORARY). `STORAGE_PROVIDER=supabase` switches to the private
   bucket `accessbridge-uploads` (owner-prefixed keys + storage RLS
   policies in `003_storage.sql`) — **not live-tested without
   credentials**.
4. **Demo AI outputs** — vision/OCR/STT return labelled demo text unless
   `AI_API_KEY` is set; TTS endpoint returns 503 without a backend.
   Local text algorithms are real but heuristic, not model-backed.
5. **Session denylist is process-scoped** — logout revocation survives
   within one process; multi-instance deployments need shared storage
   (Phase 3/4).
6. **Browser speech** — TTS/voice input use the Web Speech API (Chrome/Edge
   best support); graceful fallbacks provided elsewhere.

## Roadmap

- **Phase 3** — PostgreSQL schema + migrations, RLS, private storage,
  live Supabase Auth, ER diagram, backups.
- **Phase 4** — Security hardening, Playwright E2E, performance,
  accessibility audits, deployment.

---

## Phase 4 — Security, testing & deployment (complete)

Phase 4 hardens the stack and adds end-to-end verification:

- **Auth hardening** — password length capped at 128 chars (bounds scrypt
  cost), strict upload validation (sanitised extension **and** MIME), path
  traversal fixed in storage naming, `TRUST_PROXY` support, CORS rejects
  disallowed origins with 403, `X-Frame-Options: DENY`.
- **Security regression suite** — `backend/tests/security.test.ts` covers
  DoS caps, CORS, 429 envelopes, SQLi literal-storage, headers, and the
  ownership→404 rule (backend suite: 101 tests).
- **E2E (Playwright)** — latest run: `e2e/ui` 25/25 (including 16 axe
  scans) and `e2e/api` 13/13 against the running Compose frontend, Express
  API, PostgreSQL and FastAPI AI service. The API suite covers auth, IDOR,
  vision and hearing uploads/jobs, learning jobs, reminder CRUD, feedback,
  contact, activity and admin access. Local vision/STT results are labelled
  demo responses, not verification of external AI providers.
  - `PLAYWRIGHT_BROWSERS_PATH=$PWD/.pw-browsers npx playwright test --config playwright.config.ts`
  - `PLAYWRIGHT_BROWSERS_PATH=$PWD/.pw-browsers npx playwright test --config playwright.api.config.ts`
  - Both configurations use `reuseExistingServer`: confirm what is running
    on ports 3000/4000 before interpreting results. The UI config otherwise
    expects a prebuilt mock-mode frontend; its build-time API URL cannot be
    changed at runtime. The API config also starts an unused local AI service
    on port 8123 when the API is already running via Compose. The production
    API's auth rate limit may require a fresh test instance between runs.
  - Install Chromium: `PLAYWRIGHT_BROWSERS_PATH=$PWD/.pw-browsers npx playwright install chromium`.
- **Accessibility** — axe-core (WCAG 2.1 A/AA tags): 0 violations in the
  default states of 16 routes (6 public + 10 authenticated); route redirects
  are checked. Lighthouse: accessibility 100 on landing/login/features
  (`docs/audits/`). Automated checks are not a WCAG conformance audit.
- **Dependency audits** — `npm audit` 0/0 (root, backend); `pip-audit`
  0/0 (ai-service runtime + dev); lighthouse isolated in `tools/audit/`
  with 2 documented residual advisories (unused code paths).
- **Production verification** — backend run as `NODE_ENV=production
  node dist/server.js` (smoke: health, register, 401/403, headers);
  frontend served via `next start` throughout E2E.
- **Compose** — locally built and run: web, API, local AI and PostgreSQL 17;
  fresh migrations, login and cross-container AI jobs were verified. For an
  isolated local run, set `POSTGRES_PASSWORD` and `JWT_SECRET` in the shell
  or root `.env`, then run `docker compose up --build` (or `docker-compose`).
  **Do not expose this stack to real users:** it seeds a known demo admin even
  in production mode, trusts proxy headers and exposes the AI service. See
  `SECURITY.md` for these and other deployment limitations.

See `SECURITY.md` for what is and is not verified, and `docs/audits/` for
raw audit artifacts.
