// Renders src/content/diagrams/*.mmd to static SVG at author time, so pages ship no mermaid runtime.
import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { chromium } from "playwright";
import { diagramHashComment, mermaidConfig } from "../src/lib/diagram-config";

declare global {
  interface Window {
    mermaid: {
      initialize(config: typeof mermaidConfig): void;
      render(id: string, source: string): Promise<{ svg: string }>;
    };
  }
}

const root = resolve(import.meta.dir, "..");
const srcDir = join(root, "src/content/diagrams");
const outDir = join(srcDir, "generated");
const mermaidJs = join(root, "node_modules/mermaid/dist/mermaid.min.js");
const monoFont = join(root, "node_modules/geist/dist/fonts/geist-mono/GeistMono-Variable.woff2");

const files = (await readdir(srcDir)).filter((file) => file.endsWith(".mmd"));
const font = (await readFile(monoFont)).toString("base64");

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent(
  `<style>@font-face{font-family:"Geist Mono";src:url(data:font/woff2;base64,${font}) format("woff2");font-weight:100 900}</style><body></body>`,
);
await page.addScriptTag({ path: mermaidJs });
await page.evaluate(() => document.fonts.load('14px "Geist Mono"'));

let written = 0;
for (const file of files) {
  const source = await readFile(join(srcDir, file), "utf8");
  const id = file.replace(/\.mmd$/, "");
  const svg = await page.evaluate(
    async ({ id, source, config }) => {
      window.mermaid.initialize(config);
      const { svg } = await window.mermaid.render(`d-${id.replace(/\W/g, "-")}`, source);
      return svg;
    },
    { id, source, config: mermaidConfig },
  );
  const hash = createHash("sha256").update(source).digest("hex").slice(0, 16);
  await writeFile(join(outDir, `${id}.svg`), `${diagramHashComment(hash)}\n${svg}\n`);
  written++;
}

await browser.close();
console.log(`rendered ${written} diagram(s) to ${outDir}`);
