import { describe, expect, test } from "bun:test";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { locales } from "@/i18n/config";
import { DIAGRAM_HASH_PATTERN } from "@/lib/diagram-config";
import { resumeHash, resumeLockPath } from "@/lib/resume-lock";
import { escapeHtml } from "@/lib/resume-template";
import { color } from "@/lib/tokens";
import { articles } from "./articles";
import { projects } from "./projects";
import { formatMonth, localePath, site } from "./site";
import type { Section } from "./types";

const root = join(import.meta.dir, "../..");
const diagramsDir = join(root, "src/content/diagrams");

function docs(): { name: string; byLocale: Record<string, Section[]> }[] {
  return [
    ...projects.flatMap((project) =>
      project.doc
        ? [
            {
              name: project.slug,
              byLocale: { en: project.doc.en.sections, pt: project.doc.pt.sections },
            },
          ]
        : [],
    ),
    ...articles.map((article) => ({ name: article.slug, byLocale: article.body })),
  ];
}

describe("content", () => {
  test("every locale has the same section ids, unique per doc", () => {
    for (const doc of docs()) {
      const en = doc.byLocale.en?.map((section) => section.id) ?? [];
      expect(new Set(en).size).toBe(en.length);
      for (const locale of locales) {
        expect(doc.byLocale[locale]?.map((section) => section.id)).toEqual(en);
      }
    }
  });

  test("every diagram block has a source and a rendered SVG per locale", () => {
    for (const doc of docs()) {
      for (const locale of locales) {
        for (const section of doc.byLocale[locale] ?? []) {
          for (const block of section.blocks) {
            if (block.kind !== "diagram") continue;
            expect(existsSync(join(diagramsDir, `${block.id}.${locale}.mmd`))).toBe(true);
            expect(existsSync(join(diagramsDir, "generated", `${block.id}.${locale}.svg`))).toBe(
              true,
            );
          }
        }
      }
    }
  });

  test("rendered diagrams match their mermaid sources (run `bun run diagrams` if this fails)", () => {
    const sources = readdirSync(diagramsDir).filter((file) => file.endsWith(".mmd"));
    expect(sources.length).toBeGreaterThan(0);
    for (const file of sources) {
      const source = readFileSync(join(diagramsDir, file), "utf8");
      const svg = readFileSync(
        join(diagramsDir, "generated", file.replace(/\.mmd$/, ".svg")),
        "utf8",
      );
      const hash = createHash("sha256").update(source).digest("hex").slice(0, 16);
      expect(DIAGRAM_HASH_PATTERN.exec(svg)?.[1]).toBe(hash);
    }
    const rendered = readdirSync(join(diagramsDir, "generated"))
      .filter((file) => file.endsWith(".svg"))
      .map((file) => file.replace(/\.svg$/, ".mmd"));
    expect(rendered.filter((file) => !sources.includes(file))).toEqual([]);
  });

  test("resume PDFs exist, fit on one page, and match current content (else `bun run resume`)", () => {
    const lock: unknown = JSON.parse(readFileSync(resumeLockPath, "utf8"));
    for (const locale of locales) {
      const pdf = readFileSync(join(root, "public", site.resume[locale])).toString("latin1");
      expect(pdf.match(/\/Type\s*\/Page\b/g)?.length).toBe(1);
      expect(lock).toHaveProperty(locale, resumeHash(locale));
    }
  });

  test("resume template escapes content", () => {
    expect(escapeHtml(`<a href="x">&'</a>`)).toBe(
      "&lt;a href=&quot;x&quot;&gt;&amp;&#39;&lt;/a&gt;",
    );
  });

  test("project and article slugs are unique", () => {
    const slugs = [...projects.map((p) => p.slug), ...articles.map((a) => a.slug)];
    expect(new Set(slugs).size).toBe(slugs.length);
  });
});

describe("site helpers", () => {
  test("formatMonth is locale-aware and timezone-free", () => {
    expect(formatMonth("2023-08", "en")).toBe("Aug 2023");
    expect(formatMonth("2026-02-15", "pt")).toBe("fev 2026");
  });

  test("localePath always ends with a slash", () => {
    expect(localePath("en")).toBe("/en/");
    expect(localePath("pt", "/projects/shortener/")).toBe("/pt/projects/shortener/");
  });
});

describe("tokens", () => {
  test("tokens.ts mirrors the CSS theme", () => {
    const css = readFileSync(join(root, "src/app/globals.css"), "utf8");
    for (const [name, value] of Object.entries(color)) {
      const cssName = name.replace(/[A-Z]/g, (char) => `-${char.toLowerCase()}`);
      expect(css).toContain(`--color-${cssName}: ${value};`);
    }
  });
});
