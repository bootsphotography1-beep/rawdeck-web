// Quick screenshot script — captures 8 views against the running dev server.
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

mkdirSync("screenshots/vibe", { recursive: true });

const URL = process.env.URL || "http://localhost:5173/";

const b = await chromium.launch({ headless: true });
const errors = [];

async function shot(name, viewport, setup) {
  const ctx = await b.newContext({ viewport, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(`[${name}] pageerror: ${e.message}`));
  await p.goto(URL, { waitUntil: "domcontentloaded", timeout: 20000 });
  await p.waitForTimeout(800);
  if (setup) await setup(p);
  await p.waitForTimeout(300);
  await p.screenshot({ path: `screenshots/vibe/${name}.png` });
  console.log(`  ${name}.png done`);
  await ctx.close();
}

console.log("capturing…");
await shot("01-initial-dropzone", { width: 1440, height: 900 });
await shot("02-grid-default", { width: 1440, height: 900 }, async (p) => {
  await p.click('button:has-text("Import")').catch(() => {});
  await p.waitForTimeout(1500);
});
await shot("03-grid-hover", { width: 1440, height: 900 }, async (p) => {
  await p.click('button:has-text("Import")').catch(() => {});
  await p.waitForTimeout(800);
  const cells = await p.$$('div[class*="rd-photo-aspect"]');
  if (cells.length > 3) await cells[3].hover();
  await p.waitForTimeout(250);
});
await shot("04-grid-rated", { width: 1440, height: 900 }, async (p) => {
  await p.click('button:has-text("Import")').catch(() => {});
  await p.waitForTimeout(800);
  const cells = await p.$$('div[class*="rd-photo-aspect"]');
  for (let i = 0; i < 4 && i < cells.length; i++) {
    await cells[i].click();
    await p.waitForTimeout(80);
    await p.keyboard.press(["4", "5", "3", "X"][i]);
    await p.waitForTimeout(80);
  }
  await p.keyboard.press("Escape");
});
await shot("05-filter-3plus", { width: 1440, height: 900 }, async (p) => {
  await p.click('button:has-text("Import")').catch(() => {});
  await p.waitForTimeout(800);
  await p.click('button:has-text("3+")').catch(() => {});
  await p.waitForTimeout(500);
});
await shot("06-lightbox", { width: 1440, height: 900 }, async (p) => {
  await p.click('button:has-text("Import")').catch(() => {});
  await p.waitForTimeout(800);
  const cells = await p.$$('div[class*="rd-photo-aspect"]');
  if (cells.length) await cells[0].dblclick();
  await p.waitForTimeout(1500);
});
await shot("07-colorway-panel", { width: 1440, height: 900 }, async (p) => {
  await p.click('button:has-text("Import")').catch(() => {});
  await p.waitForTimeout(800);
  await p.keyboard.press("Meta+P");
  await p.waitForTimeout(600);
});
await shot("08-mobile", { width: 390, height: 844 });

console.log("ERRORS:", errors.length);
await b.close();
process.exit(0);