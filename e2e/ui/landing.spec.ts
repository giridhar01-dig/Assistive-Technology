import { expect, test } from "@playwright/test";

test.describe("landing page", () => {
  test("renders hero, modules, and skip link", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("link", { name: /skip to/i })).toBeAttached();
    await expect(page.getByRole("navigation").first()).toBeVisible();
    // Feature modules from MODULES constant are advertised.
    await expect(page.getByRole("heading", { name: /vision/i }).first()).toBeVisible();
    await expect(page.getByRole("heading", { name: /hearing/i }).first()).toBeVisible();
  });

  test("skip link becomes visible on keyboard focus", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: /skip to/i });
    await expect(skip).toBeFocused();
    await expect(skip).toBeVisible();
  });

  test("navigates to features and login", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: /features/i }).first().click();
    await expect(page).toHaveURL(/\/features/);
    await page.getByRole("link", { name: /log in|sign in/i }).first().click();
    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByRole("form", { name: /log in form/i })).toBeVisible();
  });
});

test.describe("auth flow (mock)", () => {
  test("register creates an account and lands in the app", async ({ page }) => {
    const email = `e2e-${Date.now()}@example.com`;
    await page.goto("/register");
    await page.getByRole("textbox", { name: "Display name" }).fill("E2E Tester");
    await page.getByRole("textbox", { name: "Email", exact: true }).fill(email);
    await page.getByRole("textbox", { name: "Password", exact: true }).fill("Password123!");
    await page.getByRole("textbox", { name: "Confirm password" }).fill("Password123!");
    await page.getByRole("checkbox", { name: /terms and privacy/i }).check();
    await page.getByRole("button", { name: /create account|sign up|register/i }).click();
    await page.waitForURL(/\/onboarding|\/dashboard/, { timeout: 20_000 });
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("demo login reaches the dashboard; logout returns to login", async ({ page }) => {
    await page.goto("/login");
    await page.getByRole("textbox", { name: "Email", exact: true }).fill("demo@accessbridge.ai");
    await page.getByRole("textbox", { name: "Password", exact: true }).fill("Demo1234!");
    await page.getByRole("button", { name: /log in|sign in/i }).click();
    await page.waitForURL(/\/dashboard|\/onboarding|\/communication/, { timeout: 20_000 });
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    // Logout via the app shell's account dropdown.
    await page.getByRole("button", { name: /demo user|account menu/i }).click();
    await page.getByRole("menuitem", { name: /sign out/i }).click();
    await page.waitForURL(/\/login/, { timeout: 20_000 });
    await expect(page.getByRole("form", { name: /log in form/i })).toBeVisible();
  });

  test("wrong password shows a friendly error, not a crash", async ({ page }) => {
    await page.goto("/login");
    await page.getByRole("textbox", { name: "Email", exact: true }).fill("demo@accessbridge.ai");
    await page.getByRole("textbox", { name: "Password", exact: true }).fill("wrong-password");
    await page.getByRole("button", { name: /log in|sign in/i }).click();
    await expect(page.getByRole("alert").first()).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
  });
});
