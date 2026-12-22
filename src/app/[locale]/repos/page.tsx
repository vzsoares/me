import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RepoCard } from "@/components/repo-card";
import { repos } from "@/content/repos";
import { isLocale, locales } from "@/i18n/config";
import { t } from "@/i18n/messages";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const ui = t(locale, "repos");
  return pageMetadata({
    locale,
    path: "repos",
    title: ui.meta.title,
    description: ui.meta.description,
    image: "home",
  });
}

export default async function Repos({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const ui = t(locale, "repos");

  return (
    <section aria-labelledby="repos-title">
      <header className="page-grid gap-y-8 pt-8 pb-16 lg:pt-10 lg:pb-24">
        <p className="label col-span-4 text-fg-subtle lg:col-span-3" data-hero="0">
          [ {ui.label} ]
        </p>
        <h1
          id="repos-title"
          className="section-title col-span-4 lg:col-span-9"
          data-hero
          data-hero-split
        >
          {ui.title}
        </h1>
        <p
          className="col-span-4 text-fg-muted leading-relaxed lg:col-span-6 lg:col-start-4"
          data-hero="1"
        >
          {ui.lead}
        </p>
      </header>
      <div className="page-grid pb-28">
        {repos.length === 0 ? (
          <p className="label col-span-4 text-fg-subtle lg:col-span-9 lg:col-start-4">{ui.empty}</p>
        ) : (
          <ul className="col-span-4 grid gap-4 sm:grid-cols-2 lg:col-span-9 lg:col-start-4">
            {repos.map((repo) => (
              <RepoCard key={repo.name} repo={repo} locale={locale} labels={ui} />
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
