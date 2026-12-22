"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type Locale, locales } from "@/i18n/config";
import { swapLocale } from "@/i18n/paths";

export function LangSwitch({ locale, label }: { locale: Locale; label: string }) {
  const pathname = usePathname();

  return (
    <nav aria-label={label} className="label flex gap-1 max-sm:text-[0.6875rem]">
      {locales.map((code) => {
        const current = code === locale;
        return (
          <Link
            key={code}
            href={swapLocale(pathname, code)}
            hrefLang={code}
            lang={code}
            aria-current={current ? "true" : undefined}
            className={`px-1.5 py-0.5 transition-colors max-sm:flex max-sm:h-12 max-sm:items-center ${
              current ? "bg-fg text-ink max-sm:hidden" : "text-fg-muted hover:text-fg"
            }`}
          >
            {code.toUpperCase()}
          </Link>
        );
      })}
    </nav>
  );
}
