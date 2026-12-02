import { expect, test } from "@playwright/test";

async function login(page: import("@playwright/test").Page) {
  await page.goto("/login");
  await page.getByRole("textbox", { name: "Email", exact: true }).fill("demo@accessbridge.ai");
  await page.getByRole("textbox", { name: "Password", exact: true }).fill("Demo1234!");
  await page.getByRole("button", { name: /log in|sign in/i }).click();
  await page.waitForURL(/\/dashboard|\/onboarding|\/communication/, { timeout: 20_000 });
}

test.describe("boards (mock)", () => {
  test("create, open, and delete a board", async ({ page }) => {
    await login(page);
    await page.goto("/communication");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    const title = `E2E Board ${Date.now()}`;
    await page.getByRole("button", { name: /new board/i }).click();
    await page.getByLabel(/board title|title/i).first().fill(title);
    await page.getByRole("button", { name: /^create$/i }).or(page.getByRole("button", { name: /create board/i })).first().click();

    const tab = page.getByRole("button", { name: title, exact: true });
    await expect(tab).toBeVisible({ timeout: 15_000 });

    // Delete it again so the mock store stays tidy for other runs.
    await page.getByRole("button", { name: `Delete board ${title}` }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: "Delete board" }).click();
    await expect(tab).toBeHidden({ timeout: 15_000 });
  });

  test("settings page renders preferences controls", async ({ page }) => {
    await login(page);
    await page.goto("/settings");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByLabel(/text size|font size/i).first()).toBeVisible();
  });

  test("dashboard shows module shortcuts", async ({ page }) => {
    await login(page);
    await page.goto("/dashboard");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("link", { name: /vision/i }).first()).toBeVisible();
    await expect(page.getByRole("link", { name: /learning|simplify/i }).first()).toBeVisible();
  });
});
