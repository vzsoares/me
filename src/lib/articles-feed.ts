import { site } from "@/content/site";
import type { Article } from "@/content/types";
import type { Locale } from "@/i18n/config";
import { pageUrl } from "@/lib/seo";

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/** RFC 822 date at 00:00 GMT for a `YYYY-MM-DD` string. */
export function rfc822(date: string): string {
  return new Date(`${date}T00:00:00Z`).toUTCString();
}

export function feedUrl(locale: Locale): string {
  return pageUrl(locale, "articles/feed.xml").replace(/\/$/, "");
}

/** `alternates.types` entry advertising the locale's feed in the page head. */
export function feedAlternate(locale: Locale): Record<string, string> {
  return { "application/rss+xml": feedUrl(locale) };
}

type FeedText = { title: string; description: string };

/** RSS 2.0 for already-sorted, non-draft articles; drafts are dropped again defensively. */
export function buildFeed(locale: Locale, items: Article[], text: FeedText): string {
  const published = items.filter((article) => !article.draft);
  const lines = published.map((article) => {
    const url = pageUrl(locale, `articles/${article.slug}`);
    return [
      "    <item>",
      `      <title>${escapeXml(article.title[locale])}</title>`,
      `      <link>${escapeXml(url)}</link>`,
      `      <guid isPermaLink="true">${escapeXml(url)}</guid>`,
      `      <pubDate>${rfc822(article.date)}</pubDate>`,
      `      <description>${escapeXml(article.summary[locale])}</description>`,
      ...article.tags.map((tag) => `      <category>${escapeXml(tag)}</category>`),
      "    </item>",
    ].join("\n");
  });
  const newest = published[0];
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    `    <title>${escapeXml(`${text.title} · ${site.name}`)}</title>`,
    `    <link>${escapeXml(pageUrl(locale, "articles"))}</link>`,
    `    <description>${escapeXml(text.description)}</description>`,
    `    <language>${locale === "pt" ? "pt-BR" : "en"}</language>`,
    `    <atom:link href="${escapeXml(feedUrl(locale))}" rel="self" type="application/rss+xml"/>`,
    ...(newest ? [`    <lastBuildDate>${rfc822(newest.date)}</lastBuildDate>`] : []),
    ...lines,
    "  </channel>",
    "</rss>",
    "",
  ].join("\n");
}
