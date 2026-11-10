import type { MetadataRoute } from "next";
import { articles } from "@/content/articles";
import { documentedProjects } from "@/content/projects";
import { htmlLang, locales } from "@/i18n/config";
import { pageUrl } from "@/lib/seo";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "",
    "about",
    ...documentedProjects.map((project) => `projects/${project.slug}`),
    ...articles.filter((article) => !article.draft).map((article) => `articles/${article.slug}`),
  ];
  return paths.flatMap((path) =>
    locales.map((locale) => ({
      url: pageUrl(locale, path),
      alternates: {
        languages: Object.fromEntries(locales.map((l) => [htmlLang[l], pageUrl(l, path)])),
      },
    })),
  );
}
