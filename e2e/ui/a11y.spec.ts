import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/**
 * Phase 4 axe-core scans (WCAG 2.1 A/AA rule tags).
 * These are MEASURED results — any violation must be fixed or the run fails.
 */

const PUBLIC_PAGES = [
  "/",
  "/login",
  "/register",
  "/features",
  "/about",
  "/contact",
  "/assistive-technology",
  "/assistive-technology/screen-readers",
  "/disability-awareness",
  "/disability-awareness/understanding-disability-and-rpwd-2016",
  "/resources",
];

async function scan(page: import("@playwright/test").Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState("networkidle");
  // A redirected login or onboarding page must not count as a scan of path.
  expect(new URL(page.url()).pathname).toBe(path);
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  return results;
}

function summarize(violations: Awaited<ReturnType<typeof scan>>["violations"]) {
  return violations
    .map(
      (v) =>
        `${v.id} (${v.impact}): ${v.help} → ` +
        v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")
    )
    .join("\n");
}

test.describe("axe: public pages", () => {
  for (const path of PUBLIC_PAGES) {
    test(`no WCAG A/AA violations on ${path}`, async ({ page }) => {
      const results = await scan(page, path);
      expect(summarize(results.violations)).toBe("");
    });
  }
});

test.describe("axe: authenticated pages", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/login");
    await page.getByRole("textbox", { name: "Email", exact: true }).fill("demo@accessbridge.ai");
    await page.getByRole("textbox", { name: "Password", exact: true }).fill("Demo1234!");
    await page.getByRole("button", { name: /log in|sign in/i }).click();
    await page.waitForURL(/\/dashboard|\/onboarding|\/communication/, { timeout: 20_000 });
  });

  // Every app route — full-route axe coverage (16 pages total with the
  // public set above).
  for (const path of [
    "/dashboard",
    "/onboarding",
    "/communication",
    "/vision",
    "/hearing",
    "/learning",
    "/daily-life",
    "/hands-free",
    "/history",
    "/settings",
    "/admin/cms",
  ]) {
    test(`no WCAG A/AA violations on ${path}`, async ({ page }) => {
      const results = await scan(page, path);
      expect(summarize(results.violations)).toBe("");
    });
  }
});
