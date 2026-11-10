// Writes stand-in resume PDFs so download links resolve until resume-as-code lands (docs/roadmap.md).
import { join, resolve } from "node:path";
import { chromium } from "playwright";
import { site } from "../src/content/site";

const publicDir = resolve(import.meta.dir, "../public");
const browser = await chromium.launch();
const page = await browser.newPage();

for (const [lang, path] of Object.entries(site.resume)) {
  await page.setContent(
    `<body style="font-family:ui-monospace,monospace;padding:48px"><h1>${site.name}</h1><p>PLACEHOLDER resume (${lang.toUpperCase()}). Replace ${path}.</p><p>${site.url}</p></body>`,
  );
  await page.pdf({ path: join(publicDir, path), format: "A4" });
}

await browser.close();
