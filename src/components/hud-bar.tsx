import Link from "next/link";
import type { ReactNode } from "react";
import { site } from "@/content/site";
import type { Locale } from "@/i18n/config";
import { t } from "@/i18n/messages";
import { Clock } from "./clock";
import { LangSwitch } from "./lang-switch";

const wipe =
  "link-wipe group-hover:[background-size:100%_1px] group-focus-visible:[background-size:100%_1px]";

function BarLink({
  href,
  className = "",
  children,
}: {
  href: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link href={href} className={`group inline-flex h-12 items-center hover:text-fg ${className}`}>
      <span className={wipe}>{children}</span>
    </Link>
  );
}

export function HudBar({ locale }: { locale: Locale }) {
  const common = t(locale, "common");
  const home = `/${locale}/`;

  return (
    <header className="fixed inset-x-0 bottom-0 z-50 border-line border-t bg-ink/95 backdrop-blur-md">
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
          className="label flex min-w-0 flex-1 gap-3 text-fg-muted max-sm:text-[0.6875rem] max-[339px]:gap-2 lg:col-span-5 lg:gap-4"
        >
          <BarLink href={`${home}#work`}>{common.nav.work}</BarLink>
          <BarLink href={`${home}articles/`}>{common.nav.articles}</BarLink>
          <BarLink href={`${home}talks/`}>{common.nav.talks}</BarLink>
          <BarLink href={`${home}repos/`}>{common.nav.repos}</BarLink>
          <BarLink href={`${home}about/`} className="max-sm:hidden">
            {common.nav.about}
          </BarLink>
          <a
            href={site.resume[locale]}
            target="_blank"
            rel="noopener"
            type="application/pdf"
            data-cursor={common.resume.open}
            className="group inline-flex h-12 items-center whitespace-nowrap text-fg hover:text-accent max-sm:hidden"
          >
            <span className={wipe}>
              {common.resume.label}
              <span aria-hidden="true"> ↗</span>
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
