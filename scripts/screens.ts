// Visual pass over every page in the sitemap, plus a check that each feed answers: 1280px and 390px, EN and PT, reduced motion on and off.
// Serve the export first (`bun run build && bun run start`), then `bun run screens`.
import { mkdir } from "node:fs/promises";
import { join, resolve } from "node:path";
import { chromium, type Page } from "playwright";
import { feedPath, sitePaths } from "../src/lib/site-paths";

declare global {
  interface Window {
    __cls?: number;
  }
}

const base = process.env.BASE_URL ?? "http://localhost:4173";
const outDir = resolve(import.meta.dir, "../docs/screens");
const pages = sitePaths();
const locales = ["en", "pt"];
const widths = [1280, 390];
const motions = ["reduce", "no-preference"] as const;

async function scrollThrough(page: Page) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height; y += 500) {
    await page.mouse.wheel(0, 500);
    await page.waitForTimeout(120);
  }
  await page.waitForTimeout(900);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(600);
}

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch();
const problems: string[] = [];

for (const locale of locales) {
  const response = await fetch(`${base}/${locale}/${feedPath}`);
  const body = await response.text();
  if (!response.ok || !body.includes("<rss"))
    problems.push(`${locale}/${feedPath}: not an RSS feed`);
}

for (const motion of motions) {
  for (const width of widths) {
    const context = await browser.newContext({
      viewport: { width, height: width > 500 ? 800 : 844 },
      reducedMotion: motion,
      deviceScaleFactor: 1,
    });
    await context.addInitScript(() => {
      window.__cls = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          const input = "hadRecentInput" in entry && entry.hadRecentInput === true;
          const value = "value" in entry && typeof entry.value === "number" ? entry.value : 0;
          if (!input) window.__cls = (window.__cls ?? 0) + value;
        }
      }).observe({ type: "layout-shift", buffered: true });
    });

    for (const locale of locales) {
      for (const path of pages) {
        const page = await context.newPage();
        page.on("pageerror", (error) =>
          problems.push(`${locale}/${path} ${width} ${motion}: ${error.message}`),
        );
        page.on("console", (message) => {
          if (message.type() === "error")
            problems.push(`${locale}/${path} ${width} ${motion}: ${message.text()}`);
        });
        const url = `${base}/${locale}/${path ? `${path}/` : ""}`;
        await page.goto(url, { waitUntil: "networkidle" });
        await page.waitForTimeout(motion === "reduce" ? 300 : 3200);
        const name = `${locale}-${path.replaceAll("/", "-") || "home"}-${width}-${motion === "reduce" ? "reduced" : "motion"}`;
        await page.screenshot({ path: join(outDir, `${name}-fold.png`) });
        if (motion === "no-preference") await scrollThrough(page);
        await page.screenshot({ path: join(outDir, `${name}.png`), fullPage: true });
        await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight * 0.4));
        await page.waitForTimeout(motion === "reduce" ? 200 : 1200);
        await page.screenshot({ path: join(outDir, `${name}-mid.png`) });
        const cls = await page.evaluate(() => window.__cls ?? 0);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        if (cls > 0.05) problems.push(`${name}: CLS ${cls.toFixed(3)}`);
        if (overflow > 0) problems.push(`${name}: horizontal overflow ${overflow}px`);
        console.log(`${name}  cls=${cls.toFixed(3)}  overflow=${overflow}`);
        await page.close();
      }
    }
    await context.close();
  }
}

await browser.close();
if (problems.length > 0) {
  console.log(`\n${problems.length} problem(s):\n${problems.join("\n")}`);
  process.exitCode = 1;
}
