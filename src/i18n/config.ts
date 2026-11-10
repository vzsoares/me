export const locales = ["en", "pt"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export type Localized<T = string> = Record<Locale, T>;

export function isLocale(value: string): value is Locale {
  return locales.some((locale) => locale === value);
}

export const htmlLang: Localized = { en: "en", pt: "pt-BR" };
export const ogLocale: Localized = { en: "en_US", pt: "pt_BR" };

export function otherLocale(locale: Locale): Locale {
  return locale === "en" ? "pt" : "en";
}
