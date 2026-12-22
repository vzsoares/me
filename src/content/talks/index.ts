import type { Localized } from "@/i18n/config";

export type Talk = {
  slug: string;
  /** ISO date (YYYY-MM-DD). */
  date: string;
  title: Localized<string>;
};

export const talks: readonly Talk[] = [];
