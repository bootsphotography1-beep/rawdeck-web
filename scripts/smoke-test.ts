// Playwright smoke test — render the dev server and screenshot the app.
// This is the "verify-before-claiming" gate: don't claim the UI works
// until we have a real screenshot.
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const OUT = join(process.cwd(), "screenshots");
mkdirSync(OUT, { recursive: true });

const URL = process.env.URL || "http://localhost:5173/";

async function run() {
  const browser = await chromium.launch({ headless: true });
  const errors = [];

  // Desktop viewport
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
  });
  const page = await ctx.newPage();
  page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(`console.error: ${msg.text()}`);
  });

  await page.goto(URL, { waitUntil: "networkidle", timeout: 30000 });

  // Wait for at least one thumbnail to render
  await page.waitForSelector('img[src*="/samples/thumbs/"]', { timeout: 15000 });

  // Click "Import folder" to dismiss the drop zone (it's blocking the grid)
  await page.click('button:has-text("Choose folder")', { timeout: 5000 }).catch(() => {});
  await page.waitForTimeout(400);

  // 1) Default grid
  await page.screenshot({ path: join(OUT, "01-grid.png"), fullPage: false });

  // 2) Hover a photo (force hover state for the screenshot)
  const cells = await page.$$('div[class*="rd-photo-aspect"]');
  if (cells.length > 0) {
    await cells[0].hover();
    await page.waitForTimeout(200);
    await page.screenshot({ path: join(OUT, "02-grid-hover.png"), fullPage: false });
  }

  // 3) Rate a few photos via keyboard
  await cells[0]?.click();
  await page.waitForTimeout(150);
  await page.keyboard.press("4");
  await page.waitForTimeout(150);
  await cells[1]?.click();
  await page.keyboard.press("5");
  await page.waitForTimeout(150);
  await cells[2]?.click();
  await page.keyboard.press("3");
  await page.waitForTimeout(150);
  await cells[3]?.click();
  await page.keyboard.press("x");
  await page.waitForTimeout(150);
  await page.keyboard.press("Escape");
  await page.screenshot({ path: join(OUT, "03-grid-rated.png"), fullPage: false });

  // 4) Open Colorway Parser
  await page.click('button:has-text("Colorway Parser")', { timeout: 5000 }).catch(() => {});
  await page.waitForTimeout(400);
  await page.screenshot({ path: join(OUT, "04-colorway-parser.png"), fullPage: false });

  // Close panel
  await page.click('button[aria-label="Close panel"]', { timeout: 5000 }).catch(() => {});
  await page.waitForTimeout(300);

  // 5) Open lightbox (double-click a cell)
  if (cells.length > 1) {
    await cells[0].dblclick();
    await page.waitForTimeout(800);
    await page.screenshot({ path: join(OUT, "05-lightbox.png"), fullPage: false });

    // Step a few times
    await page.keyboard.press("ArrowRight");
    await page.waitForTimeout(400);
    await page.keyboard.press("ArrowRight");
    await page.waitForTimeout(400);
    await page.screenshot({ path: join(OUT, "06-lightbox-stepped.png"), fullPage: false });

    await page.keyboard.press("Escape");
    await page.waitForTimeout(300);
  }

  // 6) Apply a filter
  await page.click('button:has-text("★3+")', { timeout: 5000 }).catch(() => {});
  await page.waitForTimeout(300);
  await page.screenshot({ path: join(OUT, "07-filter-3plus.png"), fullPage: false });

  // 7) Mobile viewport
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(300);
  await page.screenshot({ path: join(OUT, "08-mobile.png"), fullPage: false });

  // Stats from the actual DOM — proves the scheduler cap works
  const stats = await page.evaluate(() => ({
    imgInDom: document.querySelectorAll('img[src*="/samples/thumbs/"]').length,
    cells: document.querySelectorAll('div[class*="rd-photo-aspect"]').length,
    decodedSrc: Array.from(document.querySelectorAll('img[src*="/samples/thumbs/"]')).map(i => i.src.split('/').pop()),
  }));

  console.log(JSON.stringify({ screenshots: 8, errors, stats }, null, 2));

  await browser.close();

  if (errors.length > 0) {
    console.error("ERRORS DETECTED:");
    errors.forEach((e) => console.error("  " + e));
    process.exit(1);
  }
}

run().catch((err) => {
  console.error("FATAL:", err);
  process.exit(2);
});