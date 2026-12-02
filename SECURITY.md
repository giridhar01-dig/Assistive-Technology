# Security notes — AccessBridge AI

_Last updated: Phase 4 (2026-11-26). This document states only what was
**verified by automated tests or direct measurement** in this repository;
anything unverified is called out explicitly._

## Verification status at a glance

| Area | Status | Evidence |
| --- | --- | --- |
| Auth hardening (unit/integration) | ✅ verified | `backend/tests/security.test.ts` (8 tests) + auth suite |
| Ownership / IDOR controls | ✅ verified | `backend/tests/permissions.test.ts`, security sweep, E2E IDOR probe |
| Rate limiting | ✅ verified (in-process) | security tests (429 + `Retry-After` envelope) |
| SQL injection (parameterised queries) | ✅ verified behaviourally | SQLi payloads stored/round-tripped literally; login bypass probe fails |
| Dependency scan (npm) | ✅ 0 vulns (root, backend) | `npm audit` |
| Dependency scan (Python) | ✅ 0 vulns (runtime + dev) | `pip-audit -r ai-service/requirements*.txt` |
| End-to-end | ✅ 38 tests green | `e2e/ui` (25, including 16 axe scans) + `e2e/api` (13); latest run against Compose |
| Accessibility (axe-core, WCAG 2.1 A/AA rules) | ✅ 0 violations on 16 route default states | `e2e/ui/a11y.spec.ts` |
| Lighthouse (public pages) | ✅ measured | `docs/audits/lighthouse-*.json` (a11y 100 on all three) |
| Production mode (backend + web) | ✅ smoke-verified | `node dist/server.js` (env=production) + `next start` in E2E |
| Docker Compose | ✅ built and smoke-tested locally | web, API, AI and PostgreSQL; migrations and cross-container jobs; **not a production-readiness certification** |
| Supabase auth/RBAC path | ⚠️ unit-tested with fakes only | No live Supabase project in this environment |
| Professional penetration test | ❌ not performed | — |
| Full WCAG 2.1 AA certification | ❌ not claimed | axe rule-scans pass; no manual/screen-reader audit |

## Authentication & sessions

- Passwords: scrypt (per-user random salt), **length 8–128 characters**
  (the upper bound was added in Phase 4 to bound hashing cost — oversized
  passwords are rejected with `400 validation_error` before hashing).
- JWT: HS256, 24 h expiry, `JWT_SECRET` **required in production** (boot
  fails without it; dev uses an ephemeral random secret per boot).
- Logout/revocation via server-side denylist; tokens are never stored in
  cookies (Authorization header only) — no CSRF surface on the API.
- Login/register rate limits: 30 requests / 15 min per IP
  (`AUTH_RATE_LIMIT_*`), tested (429 + `Retry-After`).
- **Critical deployment limitation:** the Compose stack currently seeds a
  known demo **admin** account (`demo@accessbridge.ai` / `Demo1234!`), even
  with `NODE_ENV=production`. Do not expose this configuration publicly or
  use it for real users. Disable demo seeding and remove any existing demo
  account before a real deployment; changing environment variables alone
  does not remove an account already in the database.

## Authorization

- Every user-scoped resource resolves **ownership first**: foreign access
  returns `404` (never 403/500) — verified for boards, items, reminders,
  phrases, jobs, files, activity (tests + E2E probe).
- Admin-only routes (`/admin/*`, backup status) require `role=admin`.
- PostgreSQL layer: Row-Level Security on all user tables
  (`user_id = auth.uid()`), policies verified live against PostgreSQL 17 in
  Phase 3 (`backend/tests/db-integration.test.ts`).

## Input validation & files

- All request bodies validated with zod schemas (allow-listed fields,
  string length caps, enum limits).
- Uploads: multer 10 MB cap; **both** the declared MIME type **and** a
  sanitised extension (`^\.[a-z0-9]{1,10}$`, applied via `safeExt()`) must
  be on the per-kind allow-list — extension and MIME are no longer
  OR-combined (Phase 4 hardening).
- Storage keys are server-generated (`<userId>/<fileId><safeExt>`);
  original filenames are never used in paths (path-traversal class fixed
  and regression-tested).
- SQL/HTML payloads are stored as inert data (behavioural test: SQLi
  payload round-trips verbatim; forged login email does not authenticate).

## Transport & browser hardening

- CORS: explicit origin allowlist (`CORS_ORIGINS`); disallowed origins are
  rejected with `403 {"error":{"code":"forbidden"}}` before routing
  (Phase 4 — previously they passed through header-less with 200).
- Security headers via helmet: `X-Frame-Options: DENY`, `nosniff`,
  CSP (`default-src 'self'`, no inline scripts, `frame-ancestors 'self'`),
  `X-Powered-By` removed. Verified in tests + live prod smoke.
- `TRUST_PROXY=true` (opt-in) enables `X-Forwarded-For` trust so rate
  limits see real client IPs behind a reverse proxy — **only enable when
  actually behind a proxy**.
- Rate limits: 300 req/15 min/IP general API, 30/15 min auth (test env
  disables them; E2E raises them explicitly).

## Data & storage

- Supabase Storage policies use a private bucket and `<userId>/` prefix;
  the Supabase integration has not been verified against a live project.
  The local provider writes under `UPLOADS_DIR/<userId>/`.
- Backups: `GET /admin/backup-status` reports configuration state only and
  **always returns `verified: false`** unless a real verification run has
  been performed (honest-status design, `docs/BACKUPS.md`).
- `backend/.env.example` documents variables; `.env` is ignored and
  `.dockerignore` excludes env files from images.

## Dependency scanning (Phase 4)

- `npm audit` — **0 vulnerabilities** in root and `backend/`.
- Isolated lighthouse tooling (`tools/audit/`) carries 2 accepted residual
  advisories (`extract-zip` — no fixed release exists upstream; `zod <4.6.6`
  via chromium-bidi). Both sit in Puppeteer browser-download code paths
  that are never executed (Chrome binary is pinned via `CHROME_PATH`).
- `pip-audit` — **0 vulnerabilities** in `ai-service/requirements.txt` and
  `requirements-dev.txt` (pytest was bumped to ≥9.0.3 for PYSEC-2026-1845).

## Known limitations (explicitly NOT verified)

1. Compose was verified locally, not in a production deployment. It seeds a
   known demo admin; the API enables `TRUST_PROXY` despite exposed ports, and
   the AI service is directly exposed. Resolve these deployment risks and use
   appropriately configured authentication, proxying and network restrictions
   before exposing the stack. Local AI vision/STT outputs are demo responses.
2. Supabase auth provider (GoTrue integration) is unit-tested with a fake
   client only; no live Supabase project was available.
3. No penetration testing, fuzzing, or third-party audit was performed.
4. Accessibility: automated axe-core scans (WCAG 2.1 A/AA rule tags) pass
   on 16 routes in their default states, and Lighthouse accessibility is 100 on landing/login/
   features — this is **not** a claim of full WCAG 2.1 AA conformance
   (no manual/screen-reader audit was run).
5. Rate limiting was validated in-process; behaviour behind a production
   CDN/proxy with `TRUST_PROXY` is configuration-dependent.
6. The latest E2E runs used Compose with PostgreSQL and local AI providers.
   The standalone test config may instead start an in-memory backend, and
   `reuseExistingServer` can silently select an already-running service. The
   results do not verify external AI providers or live Supabase.

## Reporting a vulnerability

Open a private security advisory (or email the maintainers) with steps to
reproduce. Please do not file public issues for exploitable bugs.
