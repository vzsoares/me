import type { Block } from "@/content/types";
import type { Locale } from "@/i18n/config";
import { t } from "@/i18n/messages";
import { CodeBlock } from "./code-block";
import { Diagram } from "./diagram";
import { Inline } from "./inline";

export function Blocks({ blocks, locale }: { blocks: Block[]; locale: Locale }) {
  const doc = t(locale, "doc");

  return blocks.map((block, index) => {
    const key = `${block.kind}-${index}`;
    switch (block.kind) {
      case "p":
        return (
          <p key={key} className="my-4 text-fg-muted leading-relaxed">
            <Inline text={block.text} />
          </p>
        );
      case "h3":
        return (
          <h3 key={key} className="mt-10 mb-3 font-medium text-fg text-xl tracking-tight">
            {block.text}
          </h3>
        );
      case "list": {
        const List = block.ordered ? "ol" : "ul";
        return (
          <List key={key} className="my-4 space-y-2.5 text-fg-muted leading-relaxed">
            {block.items.map((item) => (
              <li key={item} className="grid grid-cols-[1.25rem_1fr]">
                <span aria-hidden="true" className="text-accent">
                  ▪
                </span>
                <span>
                  <Inline text={item} />
                </span>
              </li>
            ))}
          </List>
        );
      }
      case "code":
        return (
          <CodeBlock
            key={key}
            code={block.code}
            lang={block.lang}
            file={block.file}
            copy={doc.copy}
            copied={doc.copied}
          />
        );
      case "diagram":
        return (
          <Diagram
            key={key}
            id={block.id}
            locale={locale}
            caption={block.caption}
            sourceLabel={doc.diagramSource}
          />
        );
      case "table":
        return (
          <figure key={key} className="my-6 overflow-x-auto">
            <table className="w-full min-w-[34rem] border-collapse text-left text-sm">
              <thead>
                <tr className="label border-line-strong border-b text-fg-subtle">
                  {block.head.map((cell) => (
                    <th key={cell} scope="col" className="py-2 pr-4 font-normal">
                      {cell}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((row) => (
                  <tr key={row.join("|")} className="border-line border-b text-fg-muted">
                    {row.map((cell, cellIndex) => (
                      <td
                        // biome-ignore lint/suspicious/noArrayIndexKey: columns are fixed by the table head
                        key={cellIndex}
                        className={`py-2.5 pr-4 align-top ${cellIndex === row.length - 1 ? "tabular-nums" : ""}`}
                      >
                        <Inline text={cell} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            {block.caption ? (
              <figcaption className="label mt-2 text-fg-subtle">{block.caption}</figcaption>
            ) : null}
          </figure>
        );
      case "callout":
        return (
          <aside key={key} className="frame my-8 border-accent border-l bg-ink-raised p-5">
            <p className="label mb-2 text-accent">{block.label}</p>
            <p className="text-fg-muted leading-relaxed">
              <Inline text={block.text} />
            </p>
          </aside>
        );
      case "resource":
        return (
          <section key={key} className="my-10 border-line border-t pt-6">
            <p className="label mb-1 text-fg-subtle">
              {String(block.n).padStart(2, "0")} / {block.file}
            </p>
            <h3 className="font-medium text-fg text-xl tracking-tight">{block.title}</h3>
            <CodeBlock
              code={block.code}
              lang={block.lang}
              file={block.file}
              copy={doc.copy}
              copied={doc.copied}
            />
            <ul className="space-y-2 text-fg-muted text-sm leading-relaxed">
              {block.why.map((reason) => (
                <li key={reason} className="grid grid-cols-[1.5rem_1fr]">
                  <span aria-hidden="true" className="label pt-1 text-accent">
                    →
                  </span>
                  <span>
                    <Inline text={reason} />
                  </span>
                </li>
              ))}
            </ul>
          </section>
        );
      default: {
        const unknown: never = block;
        return unknown;
      }
    }
  });
}
