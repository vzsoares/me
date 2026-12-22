import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TalkRow } from "@/components/talk-row";
import { site } from "@/content/site";
import { talks } from "@/content/talks";
import { isLocale, locales } from "@/i18n/config";
import { t } from "@/i18n/messages";
import { pageMetadata } from "@/lib/seo";
import { splitTalks } from "@/lib/talks";

type Props = { params: Promise<{ locale: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const ui = t(locale, "talks");
  return pageMetadata({
    locale,
    path: "talks",
    title: ui.meta.title,
    description: ui.meta.description,
    image: "home",
  });
}

export default async function Talks({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const ui = t(locale, "talks");
  const { upcoming, given } = splitTalks(
    talks,
    new Intl.DateTimeFormat("en-CA", { timeZone: site.timeZone }).format(new Date()),
  );
  const groups = [
    { id: "upcoming", title: ui.upcoming, items: upcoming },
    { id: "given", title: ui.given, items: given },
  ].filter((group) => group.items.length > 0);

  return (
    <article className="pb-28">
      <header className="page-grid gap-y-8 pt-8 pb-16 lg:pt-10 lg:pb-24">
        <p className="label col-span-4 text-fg-subtle lg:col-span-3" data-hero="0">
          [ {ui.label} ]
        </p>
        <h1 className="section-title col-span-4 lg:col-span-9" data-hero data-hero-split>
          {ui.title}
        </h1>
        <p
          className="col-span-4 text-fg-muted leading-relaxed lg:col-span-6 lg:col-start-4"
          data-hero="1"
        >
          {ui.lead}
        </p>
      </header>

      {groups.length === 0 ? (
        <p className="page-grid label text-fg-subtle">
          <span className="col-span-4 lg:col-span-9 lg:col-start-4">{ui.empty}</span>
        </p>
      ) : (
        groups.map((group) => (
          <section key={group.id} aria-labelledby={group.id} className="mb-12">
            <h2 id={group.id} className="label page-grid mb-4 text-fg-subtle">
              <span className="col-span-4 lg:col-span-3">{group.title}</span>
            </h2>
            <ul>
              {group.items.map((talk) => (
                <TalkRow key={talk.slug} talk={talk} locale={locale} />
              ))}
            </ul>
          </section>
        ))
      )}
    </article>
  );
}
