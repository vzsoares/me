import type { Article, Section } from "../types";
import { awsBill80 } from "./aws-bill-80";

export const articles: Article[] = [awsBill80];

export function getArticle(slug: string): Article | undefined {
  return articles.find((article) => article.slug === slug);
}

/** Non-draft articles, newest first; ties keep their source order. */
export function sortedPublished(list: Article[] = articles): Article[] {
  return list
    .filter((article) => !article.draft)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export function tagSlug(tag: string): string {
  return tag
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export type TagEntry = { slug: string; label: string; count: number };

/** Tags of published articles grouped by slug, sorted by label. */
export function tagsOf(list: Article[] = articles): TagEntry[] {
  const byTag = new Map<string, TagEntry>();
  for (const article of sortedPublished(list)) {
    for (const tag of article.tags) {
      const slug = tagSlug(tag);
      if (!slug) continue;
      const entry = byTag.get(slug);
      if (entry) entry.count += 1;
      else byTag.set(slug, { slug, label: tag, count: 1 });
    }
  }
  return [...byTag.values()].sort((a, b) => a.label.localeCompare(b.label, "en"));
}

export function articlesWithTag(slug: string, list: Article[] = articles): Article[] {
  return sortedPublished(list).filter((article) => article.tags.some((t) => tagSlug(t) === slug));
}

/** Neighbours in newest-first order: `prev` is the newer article, `next` the older one. */
export function adjacent(
  slug: string,
  list: Article[] = articles,
): { prev: Article | undefined; next: Article | undefined } {
  const ordered = sortedPublished(list);
  const index = ordered.findIndex((article) => article.slug === slug);
  if (index === -1) return { prev: undefined, next: undefined };
  return { prev: ordered[index - 1], next: ordered[index + 1] };
}

const WORDS_PER_MINUTE = 220;

export function readingMinutes(sections: Section[]): number {
  let words = 0;
  for (const section of sections) {
    for (const block of section.blocks) {
      const texts =
        block.kind === "list"
          ? block.items
          : block.kind === "table"
            ? block.rows.flat()
            : block.kind === "p" || block.kind === "callout"
              ? [block.text]
              : [];
      for (const text of texts) words += text.split(/\s+/).filter(Boolean).length;
    }
  }
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}
