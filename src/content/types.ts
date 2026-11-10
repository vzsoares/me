import type { Localized } from "@/i18n/config";

/** Inline text supports `code`, **bold** and [label](href). */
export type Block =
  | { kind: "p"; text: string }
  | { kind: "h3"; text: string }
  | { kind: "list"; items: string[]; ordered?: boolean }
  | { kind: "code"; lang: string; file?: string; code: string }
  | { kind: "diagram"; id: string; caption: string }
  | { kind: "table"; head: string[]; rows: string[][]; caption?: string }
  | { kind: "callout"; label: string; text: string }
  | {
      kind: "resource";
      n: number;
      title: string;
      file: string;
      lang: string;
      code: string;
      why: string[];
    };

export type Section = { id: string; title: string; blocks: Block[] };

export type Fact = { label: string; value: string };

export type DocBody = {
  title: string;
  lead: string;
  facts: Fact[];
  sections: Section[];
};

export type CoverSpec = { glyph: string; seed: number; hue: "accent" | "sand" | "steel" };

export type Project = {
  slug: string;
  name: string;
  year: string;
  repo: string;
  live?: string;
  stack: string[];
  cover: CoverSpec;
  summary: Localized;
  doc?: Localized<DocBody>;
};

export type Article = {
  slug: string;
  date: string;
  draft: boolean;
  cover: CoverSpec;
  title: Localized;
  summary: Localized;
  tags: string[];
  body: Localized<Section[]>;
};
