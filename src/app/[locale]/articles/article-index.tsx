import Link from "next/link";
import { Cover } from "@/components/cover";
import { readingMinutes, type TagEntry } from "@/content/articles";
import { formatMonth, localePath } from "@/content/site";
import type { Article } from "@/content/types";
import type { Locale } from "@/i18n/config";
import { t } from "@/i18n/messages";

type Props = {
  locale: Locale;
  title: string;
  lead: string;
  items: Article[];
  tags: TagEntry[];
  activeTag?: string;
  empty: string;
};

export function ArticleIndex({ locale, title, lead, items, tags, activeTag, empty }: Props) {
  const ui = t(locale, "articles");
  const doc = t(locale, "doc");
  const chip = "label border px-1.5 py-0.5 transition-colors hover:text-accent";

  return (
    <div className="pt-8 pb-28 lg:pt-10">
      <header className="page-grid gap-y-6 pb-16 lg:pb-24">
        <p className="label col-span-4 text-fg-subtle lg:col-span-3" data-hero="0">
          [ {ui.label} ]
        </p>
        <h1 className="section-title col-span-4 lg:col-span-9" data-hero data-hero-split>
          {title}
        </h1>
        <p
          className="col-span-4 text-fg-muted leading-relaxed lg:col-span-6 lg:col-start-4"
          data-hero="1"
        >
          {lead}
        </p>
        <nav
          aria-label={ui.tags}
          className="col-span-4 flex flex-wrap items-center gap-2 lg:col-span-9 lg:col-start-4"
          data-hero="2"
        >
          <Link
            href={localePath(locale, "articles")}
            aria-current={activeTag ? undefined : "page"}
            className={`${chip} ${activeTag ? "border-line text-fg-muted" : "border-accent text-accent"}`}
          >
            {ui.all}
          </Link>
          {tags.map((tag) => (
            <Link
              key={tag.slug}
              href={localePath(locale, `articles/tag/${tag.slug}`)}
              aria-current={tag.slug === activeTag ? "page" : undefined}
              className={`${chip} ${tag.slug === activeTag ? "border-accent text-accent" : "border-line text-fg-muted"}`}
            >
              {tag.label} <span className="text-fg-subtle">{tag.count}</span>
            </Link>
          ))}
          <a
            href={`${localePath(locale, "articles")}feed.xml`}
            className="label ml-auto text-fg-muted hover:text-accent"
          >
            {ui.feed}
          </a>
        </nav>
      </header>

      {items.length === 0 ? (
        <p className="page-grid label text-fg-subtle">
          <span className="col-span-4 lg:col-span-9 lg:col-start-4">{empty}</span>
        </p>
      ) : (
        <ul className="page-grid">
          {items.map((article) => (
            <li key={article.slug} className="col-span-4 lg:col-span-9 lg:col-start-4" data-reveal>
              <Link
                href={localePath(locale, `articles/${article.slug}`)}
                className="group grid gap-6 border-line border-y py-6 lg:grid-cols-[1fr_16rem]"
              >
                <div>
                  <p className="label mb-3 flex flex-wrap gap-x-3 gap-y-1 text-fg-subtle">
                    <time dateTime={article.date}>{formatMonth(article.date, locale)}</time>
                    <span>
                      {readingMinutes(article.body[locale])} {doc.minRead}
                    </span>
                    {article.tags.map((tag) => (
                      <span key={tag}>#{tag}</span>
                    ))}
                  </p>
                  <h2 className="text-2xl tracking-tight transition-colors group-hover:text-accent lg:text-4xl">
                    {article.title[locale]}
                  </h2>
                  <p className="mt-3 max-w-2xl text-fg-muted text-sm leading-relaxed">
                    {article.summary[locale]}
                  </p>
                </div>
                <div className="overflow-hidden border border-line">
                  <Cover spec={article.cover} label={article.title[locale]} />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
