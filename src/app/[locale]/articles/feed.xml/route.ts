import { sortedPublished } from "@/content/articles";
import { isLocale, locales } from "@/i18n/config";
import { t } from "@/i18n/messages";
import { buildFeed } from "@/lib/articles-feed";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) return new Response("Not found", { status: 404 });
  const ui = t(locale, "articles");
  const xml = buildFeed(locale, sortedPublished(), {
    title: ui.title,
    description: ui.lead,
  });
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
