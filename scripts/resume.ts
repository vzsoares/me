// Prints the EN and PT resumes to public/resume/ from site content; fails if either spills past one A4 page.
import { readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { chromium } from "playwright";
import { site } from "../src/content/site";
import { locales } from "../src/i18n/config";
import { resumeHash, resumeLockPath } from "../src/lib/resume-lock";
import { renderResume } from "../src/lib/resume-template";

const root = resolve(import.meta.dir, "..");
const fonts = join(root, "node_modules/geist/dist/fonts");

async function face(family: string, file: string): Promise<string> {
  const data = (await readFile(join(fonts, file))).toString("base64");
  return `@font-face{font-family:"${family}";src:url(data:font/woff2;base64,${data}) format("woff2");font-weight:100 900}`;
}

const fontCss = [
  await face("Geist", "geist-sans/Geist-Variable.woff2"),
  await face("Geist Mono", "geist-mono/GeistMono-Variable.woff2"),
].join("\n");

const browser = await chromium.launch();
const page = await browser.newPage();
const lock: Record<string, string> = {};

try {
  for (const locale of locales) {
    await page.setContent(renderResume(locale, fontCss), { waitUntil: "load" });
    await page.evaluate(() => document.fonts.ready);
    const out = join(root, "public", site.resume[locale]);
    const pdf = await page.pdf({ path: out, format: "A4", printBackground: true });
    const pages = (pdf.toString("latin1").match(/\/Type\s*\/Page\b/g) ?? []).length;
    if (pages !== 1)
      throw new Error(`${out} has ${pages} pages; the resume must fit on one A4 page.`);
    lock[locale] = resumeHash(locale);
    console.log(`✓ ${out}`);
  }
} finally {
  await browser.close();
}

await writeFile(resumeLockPath, `${JSON.stringify(lock, null, 2)}\n`);
