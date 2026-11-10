import { createHighlighter, type Highlighter } from "shiki";

const LANGS = ["hcl", "go", "yaml", "bash", "json", "typescript"] as const;
const THEME = "vesper";

let highlighter: Promise<Highlighter> | null = null;

function isLoaded(lang: string): lang is (typeof LANGS)[number] {
  return LANGS.some((known) => known === lang);
}

export async function highlight(code: string, lang: string): Promise<string> {
  highlighter ??= createHighlighter({ themes: [THEME], langs: [...LANGS] });
  const instance = await highlighter;
  return instance.codeToHtml(code, { lang: isLoaded(lang) ? lang : "text", theme: THEME });
}
