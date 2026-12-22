import Link from "next/link";
import { formatMonth, localePath } from "@/content/site";
import type { Talk } from "@/content/talks";
import type { Locale } from "@/i18n/config";

export function TalkRow({ talk, locale }: { talk: Talk; locale: Locale }) {
  return (
    <li className="border-line border-t" data-reveal>
      <Link
        href={localePath(locale, `talks/${talk.slug}`)}
        className="page-grid group gap-y-2 py-6 hover:text-accent"
      >
        <span className="label col-span-4 text-fg-subtle lg:col-span-3">
          <time dateTime={talk.date}>{formatMonth(talk.date, locale)}</time>
        </span>
        <span className="col-span-4 lg:col-span-9">
          <span className="block text-xl tracking-tight lg:text-2xl">{talk.title[locale]}</span>
          <span className="label mt-2 block text-fg-muted">{talk.event}</span>
          <span className="mt-2 block text-fg-muted leading-relaxed">{talk.summary[locale]}</span>
        </span>
      </Link>
    </li>
  );
}
