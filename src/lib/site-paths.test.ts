import { describe, expect, test } from "bun:test";
import { articles } from "@/content/articles";
import { talks } from "@/content/talks";
import type { Article } from "@/content/types";
import { locales } from "@/i18n/config";
import { t } from "@/i18n/messages";
import sitemap from "../app/sitemap";
import { feedPath, sitePaths } from "./site-paths";

function make(slug: string, tags: string[], draft: boolean): Article {
  return {
    slug,
    date: "2026-01-01",
    draft,
    cover: { glyph: "x", seed: 1, hue: "accent" },
    title: { en: slug, pt: slug },
    summary: { en: slug, pt: slug },
    tags,
    body: { en: [], pt: [] },
  };
}

describe("sitePaths", () => {
  test("lists the index pages", () => {
    const paths = sitePaths();
    for (const path of ["", "about", "articles", "talks", "repos"]) expect(paths).toContain(path);
  });

  test("lists published articles and their tag pages, never drafts", () => {
    const paths = sitePaths([make("live", ["AWS"], false), make("hidden", ["Secret"], true)]);
    expect(paths).toContain("articles/live");
    expect(paths).toContain("articles/tag/aws");
    expect(paths).not.toContain("articles/hidden");
    expect(paths).not.toContain("articles/tag/secret");
  });

  test("lists every talk page", () => {
    for (const talk of talks) expect(sitePaths()).toContain(`talks/${talk.slug}`);
  });
});

describe("sitemap", () => {
  const urls = sitemap().map((entry) => entry.url);

  test("has every path in both locales plus one feed per locale", () => {
    for (const locale of locales) {
      expect(urls).toContain(`https://me.zenhalab.com/${locale}/articles/`);
      expect(urls).toContain(`https://me.zenhalab.com/${locale}/talks/`);
      expect(urls).toContain(`https://me.zenhalab.com/${locale}/repos/`);
      expect(urls).toContain(`https://me.zenhalab.com/${locale}/${feedPath}`);
    }
    expect(urls).toHaveLength(sitePaths().length * locales.length + locales.length);
  });

  test("has tag pages in both locales", () => {
    for (const locale of locales)
      expect(urls).toContain(`https://me.zenhalab.com/${locale}/articles/tag/aws/`);
  });

  test("omits draft articles", () => {
    for (const article of articles.filter((a) => a.draft))
      expect(urls.some((url) => url.includes(`/articles/${article.slug}/`))).toBe(false);
  });
});

describe("nav keys", () => {
  test("exist in every locale", () => {
    for (const locale of locales) {
      const { nav } = t(locale, "common");
      for (const key of [nav.work, nav.articles, nav.talks, nav.repos, nav.about])
        expect(key.length).toBeGreaterThan(0);
    }
  });
});
