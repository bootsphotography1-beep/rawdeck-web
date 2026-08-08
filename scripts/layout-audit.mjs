import { chromium } from "playwright";
const URL = "https://canberra-national-antivirus-diploma.trycloudflare.com/";
const b = await chromium.launch({ headless: true });
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
const p = await ctx.newPage();
await p.goto(URL, { waitUntil: "networkidle" });
await p.waitForTimeout(600);
await p.click('button:has-text("Choose folder")').catch(() => {});
await p.waitForTimeout(800);

const audit = await p.evaluate(() => {
  const root = document.documentElement;
  const cs = getComputedStyle;
  const result = {
    bodyFont: cs(document.body).fontFamily,
    bodySize: cs(document.body).fontSize,
    bodyLineHeight: cs(document.body).lineHeight,
    colorPrimary: cs(document.documentElement).getPropertyValue("--rd-text-primary").trim(),
    colorSurface: cs(document.documentElement).getPropertyValue("--rd-surface-base").trim(),
    colorAccent: cs(document.documentElement).getPropertyValue("--rd-accent-primary").trim(),
  };
  // toolbar
  const toolbar = document.querySelector("header");
  if (toolbar) {
    const tcs = cs(toolbar);
    result.toolbar = {
      h: toolbar.offsetHeight,
      padding: tcs.padding,
      bg: tcs.backgroundColor,
    };
  }
  // filter bar
  const filterBar = toolbar?.nextElementSibling;
  if (filterBar) {
    const fcs = cs(filterBar);
    result.filterBar = { h: filterBar.offsetHeight, padding: fcs.padding };
  }
  // grid cells
  const cells = Array.from(document.querySelectorAll(".rd-photo-aspect"));
  result.grid = {
    cellCount: cells.length,
    sampleCell: cells[0] ? {
      w: cells[0].offsetWidth,
      h: cells[0].offsetHeight,
      radius: cs(cells[0]).borderRadius,
    } : null,
  };
  // Star badge font (rating badge inside cell)
  const stars = document.querySelector('span[style*="font-size: 10px"]');
  result.starFont = stars ? cs(stars).fontFamily : "n/a";
  // Wordmark
  const wordmark = Array.from(document.querySelectorAll("span")).find((s) => s.textContent === "RawDeck");
  if (wordmark) {
    result.wordmark = {
      font: cs(wordmark).fontFamily,
      size: cs(wordmark).fontSize,
      weight: cs(wordmark).fontWeight,
      letterSpacing: cs(wordmark).letterSpacing,
    };
  }
  // Buttons inside toolbar
  const buttons = Array.from(document.querySelectorAll("header button"));
  result.toolbarButtons = buttons.slice(0, 4).map((b) => ({
    text: b.textContent?.slice(0, 25),
    font: cs(b).fontFamily,
    size: cs(b).fontSize,
    weight: cs(b).fontWeight,
    borderRadius: cs(b).borderRadius,
    padding: cs(b).padding,
  }));
  // Eyebrow check — count `uppercase tracking` style labels
  const allText = Array.from(document.querySelectorAll("span"));
  result.eyebrowCount = allText.filter((s) => {
    const c = cs(s);
    return c.textTransform === "uppercase" && c.letterSpacing !== "normal" && parseFloat(c.letterSpacing) > 0.05;
  }).length;
  // em-dash check
  const text = document.body.textContent || "";
  result.emDashCount = (text.match(/—/g) || []).length;
  // Section count
  result.sectionCount = document.querySelectorAll("section, header, footer").length;
  // Layout diversity: count distinct grid-template-columns values across major surfaces
  const grids = new Set();
  Array.from(document.querySelectorAll("*")).forEach((el) => {
    const g = cs(el).gridTemplateColumns;
    if (g && g !== "none") grids.add(g);
  });
  result.distinctGrids = grids.size;
  // Three-equal-card check (AI tell: 3 equal columns)
  result.threeEqualCols = Array.from(grids).filter((g) => g.split(" ").length === 3 && g.split(" ").every((c) => c.includes("fr") && c === g.split(" ")[0])).length;
  return result;
});
console.log(JSON.stringify(audit, null, 2));
await b.close();
