export const owner = "vzsoares";

/** Repos shown on the site, in display order. Edit this list, then run `bun run repos`. */
export const picks: readonly string[] = [
  "nanduti",
  "moranduba",
  "moanete",
  "dotfiles",
  "mao-na-massa-terraform",
  "introducao-ao-terraform",
  "corrente-de-responsabilidade",
  "inversao-de-dependencia",
  "openapi-swagger-portal",
];

/** Private repos allowed to appear. Empty on purpose: the site lists public repos only. */
export const privatePicks: readonly string[] = [];
