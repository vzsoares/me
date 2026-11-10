import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Locale } from "@/i18n/config";
import { DIAGRAM_HASH_PATTERN } from "@/lib/diagram-config";

const DIR = join(process.cwd(), "src/content/diagrams");

export function readDiagram(id: string, locale: Locale): { svg: string; source: string } {
  const svg = readFileSync(join(DIR, "generated", `${id}.${locale}.svg`), "utf8")
    .replace(DIAGRAM_HASH_PATTERN, "")
    .trim();
  const source = readFileSync(join(DIR, `${id}.${locale}.mmd`), "utf8").trim();
  return { svg, source };
}

type Props = { id: string; locale: Locale; caption: string; sourceLabel: string };

export function Diagram({ id, locale, caption, sourceLabel }: Props) {
  const { svg, source } = readDiagram(id, locale);

  return (
    <figure className="frame my-8 border border-line">
      <div
        className="diagram overflow-x-auto p-4 lg:p-8"
        role="img"
        aria-label={caption}
        // biome-ignore lint/security/noDangerouslySetInnerHtml: SVG rendered from repo mermaid sources at author time
        dangerouslySetInnerHTML={{ __html: svg }}
      />
      <figcaption className="flex flex-wrap items-baseline justify-between gap-3 border-line border-t px-3 py-2">
        <span className="label text-fg-muted">{caption}</span>
        <details className="group w-full">
          <summary className="label cursor-pointer list-none text-fg-subtle hover:text-accent">
            <span className="group-open:hidden">+ </span>
            <span className="hidden group-open:inline">− </span>
            {sourceLabel}
          </summary>
          <pre className="mt-2 overflow-x-auto font-mono text-fg-muted text-xs leading-relaxed">
            {source}
          </pre>
        </details>
      </figcaption>
    </figure>
  );
}
