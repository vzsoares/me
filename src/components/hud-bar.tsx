import Link from "next/link";
import { site } from "@/content/site";
import type { Locale } from "@/i18n/config";
import { t } from "@/i18n/messages";
import { Clock } from "./clock";
import { LangSwitch } from "./lang-switch";

export function HudBar({ locale }: { locale: Locale }) {
  const common = t(locale, "common");
  const home = `/${locale}/`;

  return (
    <header className="fixed inset-x-0 bottom-0 z-50 border-line border-t bg-ink/85 backdrop-blur-md">
      <div className="flex h-12 items-center gap-3 px-4 sm:gap-4 lg:grid lg:grid-cols-12 lg:gap-x-5 lg:px-5">
        <Link
          href={home}
          aria-label={`${site.name}, ${common.nav.home}`}
          data-cursor={common.nav.home}
          className="flex shrink-0 items-center gap-2 lg:col-span-3"
        >
          <span aria-hidden="true" className="size-2 bg-accent" />
          <span className="hidden font-pixel text-lg leading-none sm:inline">vz</span>
        </Link>
        <nav
          aria-label={common.nav.label}
          className="label flex min-w-0 flex-1 gap-3 text-fg-muted lg:col-span-5 lg:gap-4"
        >
          <Link href={`${home}#work`} className="link-wipe hover:text-fg">
            {common.nav.work}
          </Link>
          <Link href={`${home}#articles`} className="link-wipe hover:text-fg">
            {common.nav.articles}
          </Link>
          <Link href={`/${locale}/about/`} className="link-wipe hover:text-fg">
            {common.nav.about}
          </Link>
          <a
            href={site.resume[locale]}
            target="_blank"
            rel="noopener"
            type="application/pdf"
            data-cursor={common.resume.open}
            className="link-wipe whitespace-nowrap text-fg hover:text-accent"
          >
            {common.resume.label}
            <span aria-hidden="true" className="hidden sm:inline">
              {" "}
              ↗
            </span>
          </a>
        </nav>
        <div className="hidden lg:col-span-3 lg:block">
          <Clock label={common.clock} />
        </div>
        <div className="ml-auto flex shrink-0 justify-end lg:col-span-1">
          <LangSwitch locale={locale} label={common.lang.label} />
        </div>
      </div>
    </header>
  );
}
