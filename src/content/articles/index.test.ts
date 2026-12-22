import { describe, expect, test } from "bun:test";
import type { Article } from "../types";
import { adjacent, articles, articlesWithTag, sortedPublished, tagSlug, tagsOf } from "./index";

function make(slug: string, date: string, tags: string[], draft = false): Article {
  return {
    slug,
    date,
    draft,
    cover: { glyph: "x", seed: 1, hue: "accent" },
    title: { en: slug, pt: slug },
    summary: { en: slug, pt: slug },
    tags,
    body: { en: [], pt: [] },
  };
}

const fixture = [
  make("old", "2026-01-05", ["AWS", "Terraform"]),
  make("draft", "2026-12-01", ["Secret"], true),
  make("new", "2026-11-09", ["aws", "FinOps"]),
  make("mid", "2026-06-01", ["Terraform"]),
];

describe("sortedPublished", () => {
  test("newest first and drafts excluded", () => {
    expect(sortedPublished(fixture).map((a) => a.slug)).toEqual(["new", "mid", "old"]);
  });

  test("does not reorder the input", () => {
    const copy = [...fixture];
    sortedPublished(fixture);
    expect(fixture).toEqual(copy);
  });
});

describe("tags", () => {
  test("slug folds case, accents and punctuation", () => {
    expect(tagSlug("Visão Geral!")).toBe("visao-geral");
    expect(tagSlug("AWS")).toBe("aws");
  });

  test("group by slug, skip draft-only tags", () => {
    const tags = tagsOf(fixture);
    expect(tags.map((t) => t.slug)).toEqual(["aws", "finops", "terraform"]);
    expect(tags.find((t) => t.slug === "aws")?.count).toBe(2);
    expect(tags.some((t) => t.slug === "secret")).toBe(false);
  });

  test("articlesWithTag is sorted and hides drafts", () => {
    expect(articlesWithTag("terraform", fixture).map((a) => a.slug)).toEqual(["mid", "old"]);
    expect(articlesWithTag("secret", fixture)).toEqual([]);
  });

  test("real article dates are YYYY-MM-DD and tags slugify", () => {
    for (const locale of ["en", "pt"] as const) {
      for (const article of sortedPublished(articles)) {
        expect(article.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(article.title[locale].length).toBeGreaterThan(0);
        for (const tag of article.tags) expect(tagSlug(tag)).not.toBe("");
      }
    }
  });
});

describe("adjacent", () => {
  test("middle has both neighbours", () => {
    const { prev, next } = adjacent("mid", fixture);
    expect(prev?.slug).toBe("new");
    expect(next?.slug).toBe("old");
  });

  test("ends have one side", () => {
    expect(adjacent("new", fixture)).toEqual({ prev: undefined, next: fixture[3] });
    expect(adjacent("old", fixture).next).toBeUndefined();
    expect(adjacent("old", fixture).prev?.slug).toBe("mid");
  });

  test("single article and unknown slug have none", () => {
    expect(adjacent("only", [make("only", "2026-01-01", [])])).toEqual({
      prev: undefined,
      next: undefined,
    });
    expect(adjacent("draft", fixture)).toEqual({ prev: undefined, next: undefined });
  });
});
