import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { sortedPublished, tagsOf } from "@/content/articles";
import { isLocale } from "@/i18n/config";
import { t } from "@/i18n/messages";
import { feedAlternate } from "@/lib/articles-feed";
import { pageMetadata } from "@/lib/seo";
import { ArticleIndex } from "./article-index";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const ui = t(locale, "articles");
  const meta = pageMetadata({
    locale,
    path: "articles",
    title: ui.meta.title,
    description: ui.meta.description,
    image: "home",
  });
  return { ...meta, alternates: { ...meta.alternates, types: feedAlternate(locale) } };
}

export default async function ArticlesPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const ui = t(locale, "articles");
  return (
    <ArticleIndex
      locale={locale}
      title={ui.title}
      lead={ui.lead}
      items={sortedPublished()}
      tags={tagsOf()}
      empty={ui.empty}
    />
  );
}
