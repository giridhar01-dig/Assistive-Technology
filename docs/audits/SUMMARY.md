# Phase 4 audit record

Lighthouse JSON artifacts in this directory are raw tool output. Scores below are
**measured**, not aspirational.

## Lighthouse (Chromium headless, mobile emulation, default throttling)

Run from `tools/audit/` with `CHROME_PATH` pointing at the Playwright
Chromium binary and `--chrome-flags="--headless=new --no-sandbox"`:

| Page | Performance | Accessibility | Best practices | SEO | Raw |
| --- | --- | --- | --- | --- | --- |
| `/` (landing) | 95 | 100 | 100 | 100 | `lighthouse-landing.json` |
| `/login` | 80 | 100 | 100 | 100 | `lighthouse-login.json` |
| `/features` | 98 | 100 | 100 | 100 | `lighthouse-features.json` |

Notes:
- Measured against the production build (`next start`) while the full
  stack (backend :4000, ai-service :8123) was running.
- Login's performance score (80) is the lowest of the three; it is not a
  correctness or accessibility issue.

## axe-core (WCAG 2.1 A/AA rule tags) via `@axe-core/playwright`

Executed against the running Compose stack as part of `npx playwright test
--config playwright.config.ts` (`e2e/ui/a11y.spec.ts`), **0 violations**
on the default state of all 16 application routes:

- Public: `/`, `/login`, `/register`, `/features`, `/about`, `/contact`
- Authenticated: `/dashboard`, `/onboarding`, `/communication`, `/vision`,
  `/hearing`, `/learning`, `/daily-life`, `/hands-free`, `/history`, `/settings`

Axe flags automated rule violations only; it does not establish WCAG
conformance or cover every interactive state. A list-semantics violation found
on onboarding was fixed before the successful run. Route assertions prevent
redirects from being mistaken for successful scans.

## Dependency scans

| Tool | Scope | Result |
| --- | --- | --- |
| `npm audit` | repo root | 0 vulnerabilities |
| `npm audit` | `backend/` | 0 vulnerabilities |
| `pip-audit -r ai-service/requirements.txt` | runtime | 0 vulnerabilities |
| `pip-audit -r ai-service/requirements-dev.txt` | dev (pytest ≥9.0.3) | 0 vulnerabilities |
| `npm audit` | `tools/audit/` (lighthouse tree) | 2 accepted residuals — `extract-zip` (no upstream fix exists), `zod <4.6.6`; both in unused browser-download paths (see SECURITY.md) |
