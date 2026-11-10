import { experience } from "@/content/experience";
import { formatMonth, presentLabel } from "@/content/site";
import type { Locale } from "@/i18n/config";

export function ExperienceSummary({ locale, current }: { locale: Locale; current: string }) {
  const rows = experience.flatMap((company) =>
    company.roles.map((role) => ({ company: company.name, role })),
  );

  return (
    <ol className="border-line border-t">
      {rows.map(({ company, role }) => {
        const isCurrent = role.end === undefined;
        return (
          <li
            key={`${company}-${role.start}`}
            data-reveal
            className="grid grid-cols-[1rem_1fr] gap-x-4 gap-y-1 border-line border-b py-5 lg:grid-cols-[1rem_1fr_auto] lg:items-baseline"
          >
            <span
              aria-hidden="true"
              className={`mt-2 size-2 lg:mt-0 ${isCurrent ? "bg-accent" : "border border-line-strong"}`}
            />
            <p className="text-lg tracking-tight lg:text-2xl">
              {role.title[locale]} <span className="text-fg-subtle">· {company}</span>
              {isCurrent ? (
                <span className="label ml-3 inline-block translate-y-[-0.15em] border border-accent px-1.5 py-0.5 text-accent">
                  {current}
                </span>
              ) : null}
            </p>
            <p className="label col-start-2 text-fg-muted tabular-nums lg:col-start-3">
              {formatMonth(role.start, locale)} —{" "}
              {role.end ? formatMonth(role.end, locale) : presentLabel[locale]}
            </p>
          </li>
        );
      })}
    </ol>
  );
}
