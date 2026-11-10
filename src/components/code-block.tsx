import { highlight } from "@/lib/highlight";
import { CopyButton } from "./copy-button";

type Props = { code: string; lang: string; file?: string; copy: string; copied: string };

export async function CodeBlock({ code, lang, file, copy, copied }: Props) {
  const html = await highlight(code, lang);

  return (
    <figure className="frame my-6 border border-line bg-ink-raised">
      <figcaption className="label flex items-center justify-between gap-3 border-line border-b py-1 pl-3 text-fg-subtle">
        <span className="truncate">{file ?? lang}</span>
        <span className="flex items-center gap-2">
          <span aria-hidden="true">{lang}</span>
          <CopyButton code={code} copy={copy} copied={copied} />
        </span>
      </figcaption>
      {/* biome-ignore lint/security/noDangerouslySetInnerHtml: Shiki output from repo content at build time */}
      <div className="code-body" dangerouslySetInnerHTML={{ __html: html }} />
    </figure>
  );
}
