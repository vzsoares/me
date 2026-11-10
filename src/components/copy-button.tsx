"use client";

import { useState } from "react";

export function CopyButton({ code, copy, copied }: { code: string; copy: string; copied: string }) {
  const [done, setDone] = useState(false);

  const onClick = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setDone(true);
      window.setTimeout(() => setDone(false), 1600);
    } catch {
      setDone(false);
    }
  };

  return (
    <button
      type="button"
      onClick={onClick}
      data-cursor={copy}
      className="label min-w-16 px-2 py-1 text-right text-fg-muted transition-colors hover:text-accent"
    >
      <span aria-live="polite">{done ? `${copied} ✓` : copy}</span>
    </button>
  );
}
