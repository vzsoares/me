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
      <div className="page-grid h-12 items-center">
        <Link
          href={home}
          aria-label={`${site.name}, ${common.nav.home}`}
          data-cursor={common.nav.home}
          className="col-span-1 flex items-center gap-2 lg:col-span-3"
        >
          <span aria-hidden="true" className="size-2 bg-accent" />
          <span className="font-pixel text-lg leading-none">vz</span>
        </Link>
        <nav
          aria-label={common.nav.label}
          className="label col-span-2 flex gap-4 text-fg-muted lg:col-span-5"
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
        </nav>
        <div className="hidden lg:col-span-3 lg:block">
          <Clock label={common.clock} />
        </div>
        <div className="col-span-1 flex justify-end">
          <LangSwitch locale={locale} label={common.lang.label} />
        </div>
      </div>
    </header>
  );
}
