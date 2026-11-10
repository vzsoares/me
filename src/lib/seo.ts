import type { Metadata } from "next";
import { site } from "@/content/site";
import { htmlLang, type Locale, locales, ogLocale } from "@/i18n/config";

type PageMeta = {
  locale: Locale;
  /** Path after the locale, without slashes: "", "about", "projects/shortener". */
  path: string;
  title: string;
  description: string;
  /** OG image slug under /og/<locale>/. */
  image: string;
  type?: "website" | "article";
  absoluteTitle?: boolean;
  publishedTime?: string;
};

export function pageUrl(locale: Locale, path: string): string {
  return path ? `${site.url}/${locale}/${path}/` : `${site.url}/${locale}/`;
}

export function pageMetadata(meta: PageMeta): Metadata {
  const url = pageUrl(meta.locale, meta.path);
  const image = `${site.url}/og/${meta.locale}/${meta.image}.png`;
  const languages: Record<string, string> = { "x-default": pageUrl("en", meta.path) };
  for (const locale of locales) languages[htmlLang[locale]] = pageUrl(locale, meta.path);

  return {
    title: meta.absoluteTitle ? { absolute: meta.title } : meta.title,
    description: meta.description,
    alternates: { canonical: url, languages },
    openGraph: {
      type: meta.type ?? "website",
      url,
      siteName: site.name,
      title: meta.title,
      description: meta.description,
      locale: ogLocale[meta.locale],
      alternateLocale: locales.filter((l) => l !== meta.locale).map((l) => ogLocale[l]),
      images: [{ url: image, width: 1200, height: 630, alt: meta.title }],
      ...(meta.publishedTime ? { publishedTime: meta.publishedTime } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: meta.title,
      description: meta.description,
      images: [image],
    },
  };
}
