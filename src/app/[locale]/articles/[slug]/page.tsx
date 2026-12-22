import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Blocks } from "@/components/blocks";
import { Cover } from "@/components/cover";
import { adjacent, articles, getArticle, readingMinutes } from "@/content/articles";
import { formatMonth, localePath, site } from "@/content/site";
import { isLocale, locales } from "@/i18n/config";
import { t } from "@/i18n/messages";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ locale: string; slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((locale) => articles.map((article) => ({ locale, slug: article.slug })));
}

async function load(params: Props["params"]) {
  const { locale, slug } = await params;
  const article = getArticle(slug);
  if (!isLocale(locale) || !article) return null;
  return { locale, article };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await load(params);
  if (!data) return {};
  const { locale, article } = data;
  const meta = pageMetadata({
    locale,
    path: `articles/${article.slug}`,
    title: article.title[locale],
    description: article.summary[locale],
    image: `articles-${article.slug}`,
    type: "article",
    publishedTime: article.date,
  });
  return article.draft ? { ...meta, robots: { index: false, follow: true } } : meta;
}

export default async function ArticlePage({ params }: Props) {
  const data = await load(params);
  if (!data) notFound();
  const { locale, article } = data;
  const ui = t(locale, "doc");
  const common = t(locale, "common");
  const sections = article.body[locale];
  const pager = t(locale, "articles");
  const { prev, next } = article.draft
    ? { prev: undefined, next: undefined }
    : adjacent(article.slug);

  return (
    <article className="prose-doc pt-8 pb-28 lg:pt-10">
      <header className="page-grid gap-y-6">
        <Link
          href={`${localePath(locale)}#articles`}
          className="label col-span-4 text-fg-muted hover:text-accent lg:col-span-3"
          data-hero="0"
        >
          ← {common.nav.articles}
        </Link>
        <div className="col-span-4 lg:col-span-8 lg:col-start-3">
          <p className="label mb-6 flex flex-wrap gap-x-4 gap-y-1 text-fg-subtle" data-hero="1">
            <span>
              {ui.by} {site.name}
            </span>
            <time dateTime={article.date}>{formatMonth(article.date, locale)}</time>
            <span>
              {readingMinutes(sections)} {ui.minRead}
            </span>
            {article.draft ? <span className="text-accent">{ui.draft}</span> : null}
          </p>
          <h1 className="section-title" data-hero data-hero-split>
            {article.title[locale]}
          </h1>
          <p className="mt-6 text-fg-muted text-lg leading-relaxed lg:text-xl" data-hero="2">
            {article.summary[locale]}
          </p>
        </div>
        <div
          className="col-span-4 mt-6 border border-line lg:col-span-10 lg:col-start-2"
          data-hero="3"
        >
          <Cover spec={article.cover} label={article.title[locale]} />
        </div>
      </header>

      <div className="page-grid mt-16">
        <div className="col-span-4 min-w-0 lg:col-span-7 lg:col-start-4">
          {sections.map((section) => (
            <section key={section.id} aria-labelledby={section.id} className="mb-12">
              <h2 id={section.id} className="mb-4 text-2xl tracking-tight lg:text-3xl" data-split>
                {section.title}
              </h2>
              <Blocks blocks={section.blocks} locale={locale} />
            </section>
          ))}
          <ul className="mt-10 flex flex-wrap gap-1.5 border-line border-t pt-6">
            {article.tags.map((tag) => (
              <li key={tag} className="label border border-line px-1.5 py-0.5 text-fg-muted">
                {tag}
              </li>
            ))}
          </ul>
          {prev || next ? (
            <nav
              aria-label={pager.allArticles}
              className="mt-10 grid gap-4 border-line border-t pt-6 sm:grid-cols-2"
            >
              {prev ? (
                <Link
                  href={localePath(locale, `articles/${prev.slug}`)}
                  rel="prev"
                  className="group block"
                >
                  <span className="label text-fg-subtle">← {pager.newer}</span>
                  <span className="mt-1 block transition-colors group-hover:text-accent">
                    {prev.title[locale]}
                  </span>
                </Link>
              ) : (
                <span />
              )}
              {next ? (
                <Link
                  href={localePath(locale, `articles/${next.slug}`)}
                  rel="next"
                  className="group block sm:text-right"
                >
                  <span className="label text-fg-subtle">{pager.older} →</span>
                  <span className="mt-1 block transition-colors group-hover:text-accent">
                    {next.title[locale]}
                  </span>
                </Link>
              ) : null}
            </nav>
          ) : null}
        </div>
      </div>
    </article>
  );
}
