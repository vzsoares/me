import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SlideViewer } from "@/components/slide-viewer";
import { formatMonth, localePath } from "@/content/site";
import { getTalk, talks } from "@/content/talks";
import { isLocale, locales } from "@/i18n/config";
import { t } from "@/i18n/messages";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ locale: string; slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((locale) => talks.map((talk) => ({ locale, slug: talk.slug })));
}

async function load(params: Props["params"]) {
  const { locale, slug } = await params;
  const talk = getTalk(slug);
  if (!isLocale(locale) || !talk) return null;
  return { locale, talk };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await load(params);
  if (!data) return {};
  const { locale, talk } = data;
  return pageMetadata({
    locale,
    path: `talks/${talk.slug}`,
    title: talk.title[locale],
    description: talk.summary[locale],
    image: "home",
  });
}

export default async function TalkPage({ params }: Props) {
  const data = await load(params);
  if (!data) notFound();
  const { locale, talk } = data;
  const ui = t(locale, "talks");
  const slides = talk.slides?.[locale];
  const links = [
    { label: ui.video, href: talk.links.video },
    { label: ui.repo, href: talk.links.repo },
    { label: ui.slides, href: talk.links.slides },
  ].flatMap((link) => (link.href ? [{ label: link.label, href: link.href }] : []));
  const facts = [
    { label: ui.event, value: talk.event },
    { label: ui.date, value: formatMonth(talk.date, locale) },
    ...(talk.language ? [{ label: ui.language, value: talk.language.toUpperCase() }] : []),
  ];

  return (
    <article className="pt-8 pb-28 lg:pt-10">
      <header className="page-grid gap-y-6">
        <Link
          href={localePath(locale, "talks")}
          className="label col-span-4 text-fg-muted hover:text-accent lg:col-span-3"
          data-hero="0"
        >
          ← {ui.back}
        </Link>
        <div className="col-span-4 lg:col-span-9">
          <h1 className="section-title" data-hero data-hero-split>
            {talk.title[locale]}
          </h1>
          <p className="mt-6 text-fg-muted text-lg leading-relaxed lg:text-xl" data-hero="1">
            {talk.summary[locale]}
          </p>
        </div>
      </header>

      <div className="page-grid mt-12 gap-y-10">
        <dl className="col-span-4 space-y-4 lg:col-span-3">
          {facts.map((fact) => (
            <div key={fact.label}>
              <dt className="label text-fg-subtle">{fact.label}</dt>
              <dd className="mt-1">{fact.value}</dd>
            </div>
          ))}
        </dl>
        <div className="col-span-4 space-y-10 lg:col-span-9">
          {links.length > 0 ? (
            <section aria-labelledby="links">
              <h2 id="links" className="label mb-3 text-fg-subtle">
                {ui.links}
              </h2>
              <ul className="flex flex-wrap gap-3">
                {links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noreferrer"
                      className="label border border-line px-3 py-2 hover:border-accent hover:text-accent"
                    >
                      {link.label} ↗
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          {slides && slides.length > 0 ? (
            <section aria-labelledby="slides">
              <h2 id="slides" className="label mb-3 text-fg-subtle">
                {ui.slidesTitle}
              </h2>
              <SlideViewer
                slides={slides}
                labels={{
                  region: ui.slideRegion,
                  prev: ui.prev,
                  next: ui.next,
                  count: ui.count,
                }}
              />
            </section>
          ) : null}
        </div>
      </div>
    </article>
  );
}
