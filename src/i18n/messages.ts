import type { Locale } from "./config";
import enAbout from "./messages/en/about.json";
import enArticles from "./messages/en/articles.json";
import enCommon from "./messages/en/common.json";
import enDoc from "./messages/en/doc.json";
import enHome from "./messages/en/home.json";
import enRepos from "./messages/en/repos.json";
import enTalks from "./messages/en/talks.json";
import ptAbout from "./messages/pt/about.json";
import ptArticles from "./messages/pt/articles.json";
import ptCommon from "./messages/pt/common.json";
import ptDoc from "./messages/pt/doc.json";
import ptHome from "./messages/pt/home.json";
import ptRepos from "./messages/pt/repos.json";
import ptTalks from "./messages/pt/talks.json";

const en = {
  common: enCommon,
  home: enHome,
  about: enAbout,
  doc: enDoc,
  articles: enArticles,
  talks: enTalks,
  repos: enRepos,
};
type Messages = typeof en;

// Typing PT as the EN shape makes a missing key a type error; extra keys are caught in messages.test.ts.
export const messages: Record<Locale, Messages> = {
  en,
  pt: {
    common: ptCommon,
    home: ptHome,
    about: ptAbout,
    doc: ptDoc,
    articles: ptArticles,
    talks: ptTalks,
    repos: ptRepos,
  },
};

export type Namespace = keyof Messages;

export function t<N extends Namespace>(locale: Locale, namespace: N): Messages[N] {
  return messages[locale][namespace];
}
