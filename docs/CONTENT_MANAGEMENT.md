# Content Management, Fact-Checking & Verification Guide — AccessBridge AI

This guide documents how to add, update, fact-check and verify educational content in the **Assistive Technology Hub**, **Disability Awareness & Inclusion Centre** and **Government Support & Resources** directory.

---

## 1. Architecture & Updated Folder Structure

```text
accessbridge/
├── backend/
│   ├── migrations/
│   │   ├── 005_knowledge_cms.sql        # Categories, references, AT entries, articles, resources, campaigns, reviews, feedback
│   │   └── 006_knowledge_cms_rls.sql    # Public read limited to `publication_status = 'published'`
│   ├── src/
│   │   ├── data/knowledge-seed.ts       # Authoritative verified seed dataset
│   │   ├── services/cms-service.ts      # Editorial workflow enforcement & audit logging
│   │   ├── controllers/
│   │   │   ├── knowledge.controller.ts  # Public read & visitor feedback endpoints
│   │   │   └── cms.controller.ts        # Admin-only CMS CRUD, workflow, moderation & media upload
│   │   └── routes/
│   │       ├── knowledge.routes.ts      # /api/v1/knowledge/*
│   │       └── cms.routes.ts            # /api/v1/admin/cms/* (requireAuth + requireRole('admin'))
│   └── tests/knowledge-cms.test.ts      # RBAC, workflow & moderation test suite
├── src/
│   ├── app/(public)/
│   │   ├── assistive-technology/        # /assistive-technology & /assistive-technology/[slug]
│   │   ├── disability-awareness/        # /disability-awareness & /disability-awareness/[slug]
│   │   └── resources/                   # /resources (India & Global support directory)
│   ├── app/(app)/admin/cms/page.tsx     # /admin/cms (Admin CMS & Verification UI)
│   ├── components/knowledge/            # Search/filter explorer, 17-point template, quiz, checklist, verification card
│   ├── components/views/admin-cms-view.tsx
│   └── lib/
│       ├── api/knowledge-mock.ts        # localStorage fallback mirroring backend CMS & workflow
│       └── knowledge/
│           ├── seed-data.ts             # Mirrored verified seed dataset
│           └── awareness-interactive.ts # Myths vs Facts, Awareness Quiz, Checklist, RPwD 2016 schedule
└── docs/CONTENT_MANAGEMENT.md           # This guide
```

---

## 2. Editorial & Fact-Verification Workflow

Every assistive technology, educational article, government resource and awareness campaign uses a six-state editorial lifecycle enforced by `CmsService` (`backend/src/services/cms-service.ts`) and `mockCms` (`src/lib/api/knowledge-mock.ts`):

```text
draft → fact_check → editorial_approval → published → needs_review → (fact_check / editorial_approval / archived)
```

### Mandatory Verification Rules
1. **No automatic publishing:** All new records created via `/admin/cms` or `POST /api/v1/admin/cms/*` enter `draft` status and are hidden from public `/api/v1/knowledge/*` endpoints and RLS queries.
2. **Primary source requirement:** Transitioning any item to `published` is **blocked** (`400 missing_sources`) unless at least one verified `ResearchReference` ID is linked and a `lastVerifiedDate` is present.
3. **Immutable audit trail:** Every status transition creates a `content_reviews` record capturing `reviewerId`, `reviewerName`, `fromStatus`, `toStatus`, `outcome`, `changesMade`, `nextReviewDate` and timestamp.
4. **Periodic review:** Set `nextReviewDate` (typically 6 months for government schemes and 12 months for foundational concepts). When a scheme notification changes, transition the entry to `needs_review`, verify against the `.gov.in` / `.nic.in` source, update `lastVerifiedDate` and re-publish.
5. **Campaign honesty:** Do not mark `isVerifiedActive = true` on awareness campaigns unless dates, organizers and registration links are confirmed current.

---

## 3. How to Add, Update & Verify Content (Admin UI)

1. Sign in with an administrator account (`role: "admin"`, e.g. the local dev demo admin `demo@accessbridge.ai`).
2. Open **Content & Verification CMS** (`/admin/cms`) from the application sidebar.
3. **Add or verify a Research Reference first** under the **References** tab (`https://` primary source URL, publishing organization, publication date, verification notes).
4. Create a **Draft** entry in **Technologies**, **Articles**, **Resources** or **Campaigns** and link the relevant `referenceIds`.
5. Click **Review** on the draft entry and move it step-by-step:
   - `draft` → `fact_check` (verify claims, scheme eligibility, dates, respectful wording and accessibility alt text)
   - `fact_check` → `editorial_approval` (confirm 17-point completeness, no invented pricing/phone numbers, clear plain-language disclaimers)
   - `editorial_approval` → `published` (publishes immediately to the public hub and logs the verification date)
6. Check the **Feedback** tab regularly to moderate visitor accuracy, link or accessibility reports (`pending` → `reviewed` / `resolved` / `dismissed`).

---

## 4. Preferred Authoritative Sources

- World Health Organization (WHO): `https://www.who.int/`
- WHO & UNICEF Global Report on Assistive Technology (2022): `https://www.who.int/publications/i/item/9789240049451`
- India Code — Rights of Persons with Disabilities Act, 2016: `https://www.indiacode.nic.in/`
- Department of Empowerment of Persons with Disabilities (DEPwD): `https://depwd.gov.in/`
- ADIP Scheme / ARJUN Portal: `https://adip.depwd.gov.in/`
- Accessible India Campaign (*Sugamya Bharat Abhiyan*): `https://sugamyabharat.gov.in/`
- Unique Disability ID (UDID): `https://www.swavlambancard.gov.in/`
- ALIMCO: `https://www.alimco.in/`
- Indian Sign Language Research & Training Centre (ISLRTC): `https://islrtc.nic.in/`
- UNCRPD & UN Disability-Inclusive Communications Guidelines: `https://www.un.org/development/desa/disabilities/`
- W3C WCAG 2.2: `https://www.w3.org/TR/WCAG22/`
