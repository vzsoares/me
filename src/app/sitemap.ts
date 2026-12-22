import type { MetadataRoute } from "next";
import { htmlLang, locales } from "@/i18n/config";
import { pageUrl } from "@/lib/seo";
import { feedPath, sitePaths } from "@/lib/site-paths";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = sitePaths().flatMap((path) =>
    locales.map((locale) => ({
      url: pageUrl(locale, path),
      alternates: {
        languages: Object.fromEntries(locales.map((l) => [htmlLang[l], pageUrl(l, path)])),
      },
    })),
  );
  const feeds = locales.map((locale) => ({ url: pageUrl(locale, feedPath).replace(/\/$/, "") }));
  return [...pages, ...feeds];
}
