/**
 * Full-app overview video (1920×1080):
 *   Calls → filters → call detail → Leads → Test call (text + audio)
 *
 * Prerequisites: npm run dev on http://localhost:3000
 * Usage:        npm run demo:video
 * Output:       test-results/demo-videos/full-app-overview-*.webm
 */
import { mkdirSync, renameSync, readdirSync, existsSync } from "node:fs";
import { resolve, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const AUDIO = resolve(root, "demo-samples/fixtures/sample-call.mp3");
const OUT_DIR = resolve(root, "test-results/demo-videos");
const W = 1920;
const H = 1080;

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function smoothScroll(page, top, pause = 1800) {
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: "smooth" }), top);
  await sleep(pause);
}

async function main() {
  if (!existsSync(AUDIO)) {
    console.error(`Missing fixture audio: ${AUDIO}`);
    process.exit(1);
  }
  mkdirSync(OUT_DIR, { recursive: true });

  const probe = await fetch(`${BASE}/calls`).catch(() => null);
  if (!probe?.ok) {
    console.error(`App not reachable at ${BASE}. Start with: npm run dev`);
    process.exit(1);
  }

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: W, height: H },
    deviceScaleFactor: 1,
    recordVideo: { dir: OUT_DIR, size: { width: W, height: H } },
  });
  const page = await context.newPage();

  console.log(`Recording full-app overview @ ${W}x${H} → ${BASE}`);

  // ── 1. Calls overview (full width) ───────────────────────────────────
  await page.goto(`${BASE}/calls`, { waitUntil: "networkidle" });
  await sleep(2200);
  await smoothScroll(page, 280, 1600);
  await smoothScroll(page, 520, 1800);
  await smoothScroll(page, 0, 1000);

  // ── 2. Filters on Calls (accessible names: "Hot 9", "Test 5", …) ────
  await page.getByRole("button", { name: /^Hot \d/ }).click();
  await sleep(1400);
  await page.getByRole("button", { name: /^Warm \d/ }).click();
  await sleep(1200);
  await page.getByRole("button", { name: /^Cold \d/ }).click();
  await sleep(1200);
  await page.getByRole("button", { name: /^Test \d/ }).click();
  await sleep(1200);
  await page.getByRole("button", { name: /^All calls \d/ }).click();
  await sleep(1000);

  const search = page.getByLabel("Search name, agent, or number");
  await search.fill("Patel");
  await sleep(1400);
  await search.fill("");
  await sleep(800);

  // ── 3. Open a call detail ────────────────────────────────────────────
  const firstCaller = page.locator('a[href^="/calls/"]').filter({ hasText: /\(/ }).first();
  await firstCaller.click();
  await page.waitForURL(/\/calls\/[^/]+$/, { timeout: 30_000 });
  await sleep(2000);

  await smoothScroll(page, 320, 2000);
  await smoothScroll(page, 700, 2200);
  await smoothScroll(page, 1100, 2000);
  await smoothScroll(page, 0, 1000);

  // ── 4. Leads board ───────────────────────────────────────────────────
  await page.locator('[data-sidebar="menu-button"]', { hasText: "Leads" }).click();
  await page.waitForURL(/\/leads/);
  await sleep(2000);

  await page.getByRole("button", { name: /^Hot \d/ }).click();
  await sleep(1400);
  await page.getByRole("button", { name: /^Warm \d/ }).click();
  await sleep(1200);
  await page.getByRole("button", { name: /^Cold \d/ }).click();
  await sleep(1200);
  await page.getByRole("button", { name: /^Hot \d/ }).click();
  await sleep(1000);
  await smoothScroll(page, 400, 1800);
  await smoothScroll(page, 0, 900);

  const leadLink = page.locator('a[href^="/calls/"]').first();
  if (await leadLink.count()) {
    await leadLink.click();
    await page.waitForURL(/\/calls\//);
    await sleep(1800);
    await smoothScroll(page, 500, 1800);
  }

  // ── 5. Back to Calls → Test call (paste text) ────────────────────────
  await page.locator('[data-sidebar="menu-button"]', { hasText: "Calls" }).click();
  await page.waitForURL(/\/calls$/);
  await sleep(1500);

  const openBtn = page.getByTestId("test-call-open");
  await openBtn.scrollIntoViewIfNeeded();
  await openBtn.click();
  await page.getByRole("dialog").waitFor({ state: "visible", timeout: 15_000 });
  await sleep(1200);

  await page.getByTestId("test-call-tab-text").click();
  await sleep(900);
  await page.getByRole("button", { name: /SUV test drive/i }).click();
  await sleep(1400);
  await page.getByTestId("test-call-submit-text").click();
  console.log("Analyzing pasted transcript…");
  await page.waitForURL(/\/calls\/text-/, { timeout: 90_000 });
  await sleep(2500);
  await smoothScroll(page, 400, 1800);
  await smoothScroll(page, 850, 2000);

  // ── 6. Test call (upload audio) ──────────────────────────────────────
  await page.goto(`${BASE}/calls`, { waitUntil: "networkidle" });
  await sleep(1200);
  await page.getByTestId("test-call-open").click();
  await page.getByRole("dialog").waitFor({ state: "visible", timeout: 15_000 });
  await sleep(800);
  await page.getByTestId("test-call-tab-audio").click();
  await sleep(700);
  await page.getByTestId("test-call-audio-input").setInputFiles(AUDIO);
  await page.getByText("sample-call.mp3").waitFor();
  await sleep(1200);
  await page.getByTestId("test-call-submit-audio").click();
  console.log("Uploading / Deepgram…");
  await page.waitForURL(/\/calls\/upload-/, { timeout: 120_000 });
  await sleep(5000);
  await smoothScroll(page, 420, 2000);
  await smoothScroll(page, 900, 2200);
  await smoothScroll(page, 0, 1200);

  // ── 7. End on Calls list (full width) ────────────────────────────────
  await page.locator('[data-sidebar="menu-button"]', { hasText: "Calls" }).click();
  await page.waitForURL(/\/calls$/);
  await page.getByRole("button", { name: /^Test \d/ }).click();
  await sleep(2000);
  await smoothScroll(page, 300, 1600);
  await sleep(1500);

  const video = page.video();
  await context.close();
  await browser.close();

  if (video) {
    const rawPath = await video.path();
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    const dest = join(OUT_DIR, `full-app-overview-${stamp}.webm`);
    renameSync(rawPath, dest);
    console.log(`\nVideo saved: ${dest}`);
  } else {
    console.log(`Videos in ${OUT_DIR}:`, readdirSync(OUT_DIR).filter((f) => f.endsWith(".webm")));
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
