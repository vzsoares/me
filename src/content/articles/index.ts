import type { Article, Section } from "../types";
import { awsBill80 } from "./aws-bill-80";

export const articles: Article[] = [awsBill80];

export function getArticle(slug: string): Article | undefined {
  return articles.find((article) => article.slug === slug);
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
