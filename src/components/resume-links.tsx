import { site } from "@/content/site";
import type { Locale } from "@/i18n/config";
import { t } from "@/i18n/messages";

export function ResumeLinks({ locale }: { locale: Locale }) {
  const { resume } = t(locale, "common");

  return (
    <div className="flex flex-wrap gap-2">
      <a
        href={site.resume.en}
        target="_blank"
        rel="noopener"
        type="application/pdf"
        hrefLang="en"
        data-cursor={resume.open}
        className="label border border-fg bg-fg px-3 py-2 text-ink transition-colors hover:border-accent hover:bg-accent"
      >
        {resume.en} ↗
      </a>
      <a
        href={site.resume.pt}
        target="_blank"
        rel="noopener"
        type="application/pdf"
        hrefLang="pt-BR"
        data-cursor={resume.open}
        className="label border border-line-strong px-3 py-2 transition-colors hover:border-accent hover:text-accent"
      >
        {resume.pt} ↗
      </a>
    </div>
  );
}
