import { expect, test } from "@playwright/test";

async function login(page: import("@playwright/test").Page) {
  await page.goto("/login");
  await page.getByRole("textbox", { name: "Email", exact: true }).fill("demo@accessbridge.ai");
  await page.getByRole("textbox", { name: "Password", exact: true }).fill("Demo1234!");
  await page.getByRole("button", { name: "Log in", exact: true }).click();
  await page.waitForURL(/dashboard|onboarding|communication/);
}

test.beforeEach(async ({ page }) => { await login(page); });

test("learning can summarize and simplify through the API", async ({ page }) => {
  await page.goto("/learning");
  await page.getByLabel("Text to process").fill("AccessBridge helps people communicate. The platform supports different abilities. Equal access matters for everyone.");
  await page.getByRole("button", { name: "Summarize text" }).click();
  await expect(page.getByRole("heading", { name: "Summary", exact: true })).toBeVisible();
  await expect(page.getByText("AccessBridge helps people communicate.").first()).toBeVisible();
  await page.getByRole("radio", { name: "Simplify" }).click();
  await page.getByRole("button", { name: "Simplify text" }).click();
  await expect(page.getByRole("heading", { name: "Simplified text" })).toBeVisible();
});

test("vision upload returns a labelled demo result", async ({ page }) => {
  await page.goto("/vision");
  await page.locator('input[type="file"]').setInputFiles({ name: "pixel.png", mimeType: "image/png", buffer: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/a2QAAAAASUVORK5CYII=", "base64") });
  await page.getByRole("button", { name: /process|analyze|analyse|describe/i }).first().click();
  await expect(page.getByText("Demo result", { exact: true })).toBeVisible();
});

test("hearing upload returns a labelled demo transcript", async ({ page }) => {
  await page.goto("/hearing");
  const wav = Buffer.concat([Buffer.from("RIFF"), Buffer.from([44,0,0,0]), Buffer.from("WAVEfmt "), Buffer.from([16,0,0,0,1,0,1,0,0x40,0x1f,0,0,0x40,0x1f,0,0,1,0,8,0]), Buffer.from("data"), Buffer.from([8,0,0,0]), Buffer.alloc(8, 0x80)]);
  await page.locator('input[type="file"]').setInputFiles({ name: "clip.wav", mimeType: "audio/wav", buffer: wav });
  await page.getByRole("button", { name: "Transcribe audio" }).click();
  await expect(page.getByRole("heading", { name: "Transcript", exact: true })).toBeVisible();
  await expect(page.getByText("Demo transcript", { exact: true })).toBeVisible();
});

test("reminder create, complete and delete", async ({ page }) => {
  const title = `Preview reminder ${Date.now()}`;
  await page.goto("/daily-life");
  await page.getByRole("button", { name: "New reminder" }).first().click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("textbox", { name: "Title", exact: true }).fill(title);
  await dialog.getByLabel("Date and time").fill("2030-12-01T09:00");
  await dialog.getByRole("button", { name: "Create reminder" }).click();
  await expect(page.getByText(title).first()).toBeVisible();
  await page.getByRole("checkbox", { name: `Mark "${title}" as complete` }).click();
  await expect(page.getByText(`Nice! "${title}" completed.`)).toBeVisible();
  await page.getByRole("button", { name: /^All \(\d+\)$/ }).click();
  await page.getByRole("button", { name: `Delete reminder ${title}` }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Delete", exact: true }).click();
  await expect(page.getByText(title)).toHaveCount(0);
});

test("typed hands-free command opens a module", async ({ page }) => {
  await page.goto("/hands-free");
  await page.getByPlaceholder("e.g., open vision").fill("open vision");
  await page.getByRole("button", { name: /run|send/i }).first().click();
  await expect(page).toHaveURL(/\/vision/);
});
