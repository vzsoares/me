import type { ReactNode } from "react";

const TOKEN = /(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g;

/** Renders the inline subset used in content: `code`, **bold** and [label](href). */
export function Inline({ text }: { text: string }): ReactNode {
  const parts = text.split(TOKEN).filter(Boolean);
  let offset = 0;
  return parts.map((part) => {
    const key = offset;
    offset += part.length;
    if (part.startsWith("`")) return <code key={key}>{part.slice(1, -1)}</code>;
    if (part.startsWith("**"))
      return (
        <strong key={key} className="font-medium text-fg">
          {part.slice(2, -2)}
        </strong>
      );
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (link) {
      const [, label, href] = link;
      const external = href?.startsWith("http");
      return (
        <a
          key={key}
          href={href}
          className="text-fg underline decoration-line-strong underline-offset-4 hover:decoration-accent"
          {...(external ? { target: "_blank", rel: "noopener" } : {})}
        >
          {label}
        </a>
      );
    }
    return <span key={key}>{part}</span>;
  });
}
