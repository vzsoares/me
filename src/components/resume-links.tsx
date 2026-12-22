import type { ReactNode } from "react";
import { site } from "@/content/site";
import { htmlLang, type Locale, otherLocale } from "@/i18n/config";
import { t } from "@/i18n/messages";

const variants = {
  filled: "border-fg bg-fg text-ink hover:border-accent hover:bg-accent",
  outline: "border-line-strong hover:border-accent hover:text-accent",
};

type Props = {
  locale: Locale;
  /** Style of the page-language resume; the other language is a plain text link. */
  variant?: keyof typeof variants;
  /** Rendered first in the same row, e.g. the page's main action. */
  children?: ReactNode;
};

export function ResumeLinks({ locale, variant = "filled", children }: Props) {
  const { resume } = t(locale, "common");
  const other = otherLocale(locale);

  return (
    <div className="flex flex-wrap items-center gap-2">
      {children}
      <a
        href={site.resume[locale]}
        target="_blank"
        rel="noopener"
        type="application/pdf"
        hrefLang={htmlLang[locale]}
        data-cursor={resume.open}
        className={`label border px-4 py-3.5 transition-colors ${variants[variant]}`}
      >
        {resume[locale]} ↗
      </a>
      <a
        href={site.resume[other]}
        target="_blank"
        rel="noopener"
        type="application/pdf"
        hrefLang={htmlLang[other]}
        data-cursor={resume.open}
        className="label inline-flex h-11 items-center px-2 text-fg-muted transition-colors hover:text-accent"
      >
        <span className="link-wipe">{resume[other]} ↗</span>
      </a>
    </div>
  );
}
