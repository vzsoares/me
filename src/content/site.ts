import type { Locale, Localized } from "@/i18n/config";

export const site = {
  url: "https://me.zenhalab.com",
  name: "Vinicius Zenha",
  handle: "vzsoares",
  email: "vinicius.zenha@gmail.com",
  timeZone: "America/Sao_Paulo",
  links: {
    github: "https://github.com/vzsoares",
    linkedin: "https://www.linkedin.com/in/vinicius-zenha/",
    stackoverflow: "https://stackoverflow.com/users/16923160/vzsoares",
  },
  resume: {
    en: "/resume/vinicius-zenha-resume-en.pdf",
    pt: "/resume/vinicius-zenha-curriculo-pt.pdf",
  },
} as const;

export const socials = [
  { label: "GitHub", href: site.links.github },
  { label: "LinkedIn", href: site.links.linkedin },
  { label: "Stack Overflow", href: site.links.stackoverflow },
] as const;

export function localePath(locale: Locale, path = ""): string {
  const clean = path.replace(/^\/+|\/+$/g, "");
  return clean ? `/${locale}/${clean}/` : `/${locale}/`;
}

const monthNames: Localized<readonly string[]> = {
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  pt: ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"],
};

/** Formats a `YYYY-MM` or `YYYY-MM-DD` string without touching the runtime time zone. */
export function formatMonth(value: string, locale: Locale): string {
  const [year, month] = value.split("-");
  const name = monthNames[locale][Number(month) - 1];
  return name ? `${name} ${year}` : value;
}

export const presentLabel: Localized = { en: "Present", pt: "Atual" };
