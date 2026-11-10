import type { Locale } from "./config";
import enAbout from "./messages/en/about.json";
import enCommon from "./messages/en/common.json";
import enDoc from "./messages/en/doc.json";
import enHome from "./messages/en/home.json";
import ptAbout from "./messages/pt/about.json";
import ptCommon from "./messages/pt/common.json";
import ptDoc from "./messages/pt/doc.json";
import ptHome from "./messages/pt/home.json";

const en = { common: enCommon, home: enHome, about: enAbout, doc: enDoc };
type Messages = typeof en;

// Typing PT as the EN shape makes a missing key a type error; extra keys are caught in messages.test.ts.
export const messages: Record<Locale, Messages> = {
  en,
  pt: { common: ptCommon, home: ptHome, about: ptAbout, doc: ptDoc },
};

export type Namespace = keyof Messages;

export function t<N extends Namespace>(locale: Locale, namespace: N): Messages[N] {
  return messages[locale][namespace];
}
