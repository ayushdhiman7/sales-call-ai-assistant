import path from "node:path";
import { expect, test } from "@playwright/test";

const AUDIO = path.resolve("demo-samples/fixtures/sample-call.mp3");

test.describe("Test call · audio upload", () => {
  test("uploads audio, opens call detail with Test badge", async ({ page }) => {
    await page.goto("/calls");
    const openBtn = page.getByTestId("test-call-open");
    await expect(openBtn).toBeVisible();
    await openBtn.scrollIntoViewIfNeeded();

    // Pause so the video shows the calls list before opening the sheet
    await page.waitForTimeout(1200);

    await openBtn.click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(page.getByText("Test the pipeline")).toBeVisible();
    await page.waitForTimeout(800);

    await page.getByTestId("test-call-tab-audio").click();
    await page.waitForTimeout(600);

    await page.getByTestId("test-call-audio-input").setInputFiles(AUDIO);
    await expect(page.getByText("sample-call.mp3")).toBeVisible();
    await page.waitForTimeout(1000);

    await page.getByTestId("test-call-submit-audio").click();
    await expect(
      page.getByText("Uploading & sending to Deepgram…"),
    ).toBeVisible({ timeout: 15_000 });

    // Deepgram + create call; navigate to /calls/upload-…
    await page.waitForURL(/\/calls\/upload-/, { timeout: 120_000 });
    await expect(page).toHaveURL(/\/calls\/upload-/);

    // Call detail should mark this as a Test call
    await expect(page.getByText("Test").first()).toBeVisible({ timeout: 30_000 });

    // Give Gemini time to finish analysis; LiveRefresher will update the page
    await page.waitForTimeout(8000);
    await page.evaluate(() => window.scrollTo({ top: 400, behavior: "smooth" }));
    await page.waitForTimeout(2000);
    await page.evaluate(() => window.scrollTo({ top: 900, behavior: "smooth" }));
    await page.waitForTimeout(2500);
  });
});
