import path from "node:path";
import { expect, test } from "@playwright/test";

const AUDIO = path.resolve("demo-samples/fixtures/sample-call.mp3");

test.describe("Full app overview", () => {
  test("tours Calls, detail, Leads, and Test call", async ({ page }) => {
    await page.goto("/calls");
    await expect(page.getByRole("heading", { name: /Calls/i }).or(page.getByText("Every sales call"))).toBeVisible();
    await page.waitForTimeout(1000);

    await page.getByRole("button", { name: /^Hot \d/ }).click();
    await page.waitForTimeout(600);
    await page.getByRole("button", { name: /^All calls \d/ }).click();

    await page.locator('a[href^="/calls/"]').filter({ hasText: /\(/ }).first().click();
    await page.waitForURL(/\/calls\/[^/]+$/);
    await expect(page.getByText("AI summary").or(page.getByText("Transcript"))).toBeVisible();
    await page.waitForTimeout(800);

    await page.locator('[data-sidebar="menu-button"]', { hasText: "Leads" }).click();
    await page.waitForURL(/\/leads/);
    await page.getByRole("button", { name: /^Warm \d/ }).click();
    await page.waitForTimeout(600);

    await page.locator('[data-sidebar="menu-button"]', { hasText: "Calls" }).click();
    await page.waitForURL(/\/calls$/);

    await page.getByTestId("test-call-open").click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.getByTestId("test-call-tab-text").click();
    await page.getByRole("button", { name: /SUV test drive/i }).click();
    await page.getByTestId("test-call-submit-text").click();
    await page.waitForURL(/\/calls\/text-/, { timeout: 90_000 });
    await expect(page.getByText("Test").first()).toBeVisible();

    await page.goto("/calls");
    await page.getByTestId("test-call-open").click();
    await page.getByTestId("test-call-tab-audio").click();
    await page.getByTestId("test-call-audio-input").setInputFiles(AUDIO);
    await page.getByTestId("test-call-submit-audio").click();
    await page.waitForURL(/\/calls\/upload-/, { timeout: 120_000 });
    await expect(page.getByText("Test").first()).toBeVisible();
    await page.waitForTimeout(2000);
  });
});
