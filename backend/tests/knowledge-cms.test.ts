/**
 * Knowledge Hub, Disability Awareness, Government Resources & Admin CMS tests:
 *  - Public catalog filtering & 17-field technology detail retrieval
 *  - Admin-only RBAC enforcement on /admin/cms/* (401 anonymous, 403 standard user)
 *  - Editorial fact-verification workflow (draft → fact_check → editorial_approval → published)
 *  - Guardrail: unreferenced content cannot be published; drafts never leak publicly
 *  - Visitor feedback submission & admin moderation
 *  - Safe URL validation & approved media upload restrictions
 */

import request from "supertest";
import { describe, expect, it } from "vitest";
import { auth, loginDemo, makeTestApp, registerUser } from "./helpers";

describe("Knowledge Hub & CMS", () => {
  it("lists all 6 functional categories and published assistive technologies", async () => {
    const ctx = makeTestApp();

    const cats = await request(ctx.app).get("/api/v1/knowledge/categories");
    expect(cats.status).toBe(200);
    expect(cats.body.data).toHaveLength(6);

    const techs = await request(ctx.app).get("/api/v1/knowledge/technologies");
    expect(techs.status).toBe(200);
    expect(techs.body.data.length).toBeGreaterThanOrEqual(30);

    const lowTech = await request(ctx.app).get(
      "/api/v1/knowledge/technologies?category=communication&techType=non-electronic"
    );
    expect(lowTech.status).toBe(200);
    expect(lowTech.body.data.some((t: { slug: string }) => t.slug === "communication-boards")).toBe(true);
  });

  it("returns full technology detail, verified references and related items", async () => {
    const ctx = makeTestApp();
    const res = await request(ctx.app).get("/api/v1/knowledge/technologies/screen-readers");
    expect(res.status).toBe(200);
    expect(res.body.data.technology.slug).toBe("screen-readers");
    expect(res.body.data.technology.questionsToAsk.length).toBeGreaterThan(0);
    expect(res.body.data.references.length).toBeGreaterThan(0);
    expect(res.body.data.related.length).toBeGreaterThan(0);
  });

  it("returns published articles, India government resources and campaigns", async () => {
    const ctx = makeTestApp();

    const articles = await request(ctx.app).get(
      "/api/v1/knowledge/articles?section=disability-awareness"
    );
    expect(articles.status).toBe(200);
    expect(articles.body.data.length).toBeGreaterThanOrEqual(5);

    const resources = await request(ctx.app).get("/api/v1/knowledge/resources?scope=india");
    expect(resources.status).toBe(200);
    expect(resources.body.data.some((r: { slug: string }) => r.slug === "adip-scheme-arjun")).toBe(true);

    const campaigns = await request(ctx.app).get("/api/v1/knowledge/campaigns");
    expect(campaigns.status).toBe(200);
    expect(campaigns.body.data.length).toBeGreaterThanOrEqual(3);
  });

  it("enforces admin RBAC on CMS routes (401 anonymous, 403 non-admin)", async () => {
    const ctx = makeTestApp();
    const regularUser = await registerUser(ctx.app);

    const anonRes = await request(ctx.app).get("/api/v1/admin/cms/overview");
    expect(anonRes.status).toBe(401);

    const userRes = await request(ctx.app)
      .get("/api/v1/admin/cms/overview")
      .set(auth(regularUser.token));
    expect(userRes.status).toBe(403);
    expect(userRes.body.error.code).toBe("forbidden");
  });

  it("enforces Draft → Fact-Check → Editorial Approval → Published workflow and source requirement", async () => {
    const ctx = makeTestApp();
    const admin = await loginDemo(ctx.app);

    // 1. Create a draft technology WITHOUT references
    const draftNoRef = await request(ctx.app)
      .post("/api/v1/admin/cms/technologies")
      .set(auth(admin.token))
      .send({
        slug: "tactile-timer-demo",
        name: "Tactile Kitchen Timer",
        shortDefinition: "A low-tech dial timer with raised tactile markers and loud bell.",
        primaryCategory: "daily-life",
        categories: ["daily-life", "vision"],
        techType: "non-electronic",
        whatItDoes: "Helps track cooking or task intervals by touch without screens.",
        howItWorks: "Mechanical spring dial clicks and marks raised 5-minute notches.",
        functionalNeeds: ["Independent cooking and timing"],
        whoFindsUseful: ["Blind and low-vision cooks"],
        mainFeatures: ["Raised dots", "Mechanical bell"],
        practicalBenefits: ["Zero batteries"],
        limitations: ["Short max duration (60 minutes)"],
        typesAndVariations: ["Braille dial timers"],
        trainingMaintenance: "Wipe dry after kitchen use.",
        compatibility: "None required.",
        accessAffordability: "Low-cost everyday mechanical tool.",
        costTier: "low-cost",
        availabilityNote: "Widely sold.",
        questionsToAsk: ["Are the raised markings durable under cleaning?"],
        relatedSlugs: [],
        referenceIds: [],
        lastVerifiedDate: "2026-12-02",
        nextReviewDate: "2027-06-02",
      });
    expect(draftNoRef.status).toBe(201);
    const techId = draftNoRef.body.data.id as string;
    expect(draftNoRef.body.data.publicationStatus).toBe("draft");

    // Draft must NOT be exposed publicly
    const pubBefore = await request(ctx.app).get(
      "/api/v1/knowledge/technologies/tactile-timer-demo"
    );
    expect(pubBefore.status).toBe(404);

    // Jumping directly draft -> published must fail
    const badJump = await request(ctx.app)
      .post("/api/v1/admin/cms/workflow/transition")
      .set(auth(admin.token))
      .send({
        entityType: "technology",
        entityId: techId,
        toStatus: "published",
        outcome: "Skipped checks",
        changesMade: "",
      });
    expect(badJump.status).toBe(400);
    expect(badJump.body.error.code).toBe("invalid_transition");

    // Step through fact_check -> editorial_approval
    await request(ctx.app)
      .post("/api/v1/admin/cms/workflow/transition")
      .set(auth(admin.token))
      .send({
        entityType: "technology",
        entityId: techId,
        toStatus: "fact_check",
        outcome: "Submitted for verification",
        changesMade: "Initial draft",
      })
      .expect(200);

    await request(ctx.app)
      .post("/api/v1/admin/cms/workflow/transition")
      .set(auth(admin.token))
      .send({
        entityType: "technology",
        entityId: techId,
        toStatus: "editorial_approval",
        outcome: "Copy checked",
        changesMade: "Clarity check",
      })
      .expect(200);

    // Publishing without a research reference must fail
    const missingRefPublish = await request(ctx.app)
      .post("/api/v1/admin/cms/workflow/transition")
      .set(auth(admin.token))
      .send({
        entityType: "technology",
        entityId: techId,
        toStatus: "published",
        outcome: "Ready",
        changesMade: "",
      });
    expect(missingRefPublish.status).toBe(400);
    expect(missingRefPublish.body.error.code).toBe("missing_sources");

    // Attach verified reference, then publish
    await request(ctx.app)
      .patch(`/api/v1/admin/cms/technologies/${techId}`)
      .set(auth(admin.token))
      .send({ referenceIds: ["ref_who_global_report"] })
      .expect(200);

    const published = await request(ctx.app)
      .post("/api/v1/admin/cms/workflow/transition")
      .set(auth(admin.token))
      .send({
        entityType: "technology",
        entityId: techId,
        toStatus: "published",
        outcome: "Verified against WHO assistive products guide",
        changesMade: "Linked primary reference",
      });
    expect(published.status).toBe(200);
    expect(published.body.data.status).toBe("published");

    // Now visible publicly
    const pubAfter = await request(ctx.app).get(
      "/api/v1/knowledge/technologies/tactile-timer-demo"
    );
    expect(pubAfter.status).toBe(200);
    expect(pubAfter.body.data.technology.name).toBe("Tactile Kitchen Timer");

    // Review audit records recorded
    const reviews = await request(ctx.app)
      .get(`/api/v1/admin/cms/reviews?entityType=technology&entityId=${techId}`)
      .set(auth(admin.token));
    expect(reviews.status).toBe(200);
    expect(reviews.body.data.length).toBe(3);
  });

  it("rejects unsafe non-HTTP URLs and handles visitor feedback moderation", async () => {
    const ctx = makeTestApp();
    const admin = await loginDemo(ctx.app);

    const xssUrl = await request(ctx.app)
      .post("/api/v1/admin/cms/references")
      .set(auth(admin.token))
      .send({
        title: "Unsafe Link Test",
        publishingOrganisation: "Test Org",
        url: "javascript:alert(1)",
        publicationDate: "2026",
        lastAccessedDate: "2026-12-02",
        lastVerifiedDate: "2026-12-02",
        notes: "",
      });
    expect(xssUrl.status).toBe(400);

    // Visitor submits feedback publicly
    const fb = await request(ctx.app)
      .post("/api/v1/knowledge/feedback")
      .send({
        entityType: "resource",
        entitySlug: "adip-scheme-arjun",
        feedbackCategory: "outdated-link",
        message: "Please verify the latest ARJUN portal manual link.",
      });
    expect(fb.status).toBe(201);
    const fbId = fb.body.data.id as string;

    // Admin moderates feedback
    const mod = await request(ctx.app)
      .patch(`/api/v1/admin/cms/feedback/${fbId}`)
      .set(auth(admin.token))
      .send({
        moderationStatus: "resolved",
        moderatorNote: "Verified active on 2026-12-02.",
      });
    expect(mod.status).toBe(200);
    expect(mod.body.data.moderationStatus).toBe("resolved");
  });

  it("validates approved admin media uploads (accepts PNG, rejects executable)", async () => {
    const ctx = makeTestApp();
    const admin = await loginDemo(ctx.app);

    const png = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
      "base64"
    );
    const okUpload = await request(ctx.app)
      .post("/api/v1/admin/cms/media")
      .set(auth(admin.token))
      .attach("file", png, { filename: "diagram.png", contentType: "image/png" });
    expect(okUpload.status).toBe(201);

    const okVideo = await request(ctx.app)
      .post("/api/v1/admin/cms/media")
      .set(auth(admin.token))
      .attach("file", Buffer.from("ftypmp42"), { filename: "explainer.mp4", contentType: "video/mp4" });
    expect(okVideo.status).toBe(201);

    const badUpload = await request(ctx.app)
      .post("/api/v1/admin/cms/media")
      .set(auth(admin.token))
      .attach("file", Buffer.from("MZ"), {
        filename: "malware.exe",
        contentType: "application/x-msdownload",
      });
    expect(badUpload.status).toBe(415);
  });
});
