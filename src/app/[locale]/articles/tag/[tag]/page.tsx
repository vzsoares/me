import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { articlesWithTag, tagsOf } from "@/content/articles";
import { isLocale, locales } from "@/i18n/config";
import { t } from "@/i18n/messages";
import { feedAlternate } from "@/lib/articles-feed";
import { pageMetadata } from "@/lib/seo";
import { ArticleIndex } from "../../article-index";

type Props = { params: Promise<{ locale: string; tag: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((locale) => tagsOf().map((tag) => ({ locale, tag: tag.slug })));
}

async function load(params: Props["params"]) {
  const { locale, tag } = await params;
  const entry = tagsOf().find((candidate) => candidate.slug === tag);
  if (!isLocale(locale) || !entry) return null;
  return { locale, entry };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await load(params);
  if (!data) return {};
  const { locale, entry } = data;
  const ui = t(locale, "articles");
  const meta = pageMetadata({
    locale,
    path: `articles/tag/${entry.slug}`,
    title: `${ui.title}: ${entry.label}`,
    description: `${ui.tagLead} ${entry.label}.`,
    image: "home",
  });
  return { ...meta, alternates: { ...meta.alternates, types: feedAlternate(locale) } };
}

export default async function TagPage({ params }: Props) {
  const data = await load(params);
  if (!data) notFound();
  const { locale, entry } = data;
  const ui = t(locale, "articles");
  return (
    <ArticleIndex
      locale={locale}
      title={`${ui.title}: ${entry.label}`}
      lead={`${ui.tagLead} ${entry.label}.`}
      items={articlesWithTag(entry.slug)}
      tags={tagsOf()}
      activeTag={entry.slug}
      empty={ui.noneForTag}
    />
  );
}
