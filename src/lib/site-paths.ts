import { sortedPublished, tagsOf } from "@/content/articles";
import { documentedProjects } from "@/content/projects";
import { talks } from "@/content/talks";
import type { Article } from "@/content/types";

/** Page paths after the locale, without slashes; drafts are never included. */
export function sitePaths(list?: Article[]): string[] {
  const published = sortedPublished(list);
  return [
    "",
    "about",
    "articles",
    "talks",
    "repos",
    ...documentedProjects.map((project) => `projects/${project.slug}`),
    ...tagsOf(list).map((tag) => `articles/tag/${tag.slug}`),
    ...published.map((article) => `articles/${article.slug}`),
    ...talks.map((talk) => `talks/${talk.slug}`),
  ];
}

/** Feed routes have no trailing slash and no HTML alternates. */
export const feedPath = "articles/feed.xml";
