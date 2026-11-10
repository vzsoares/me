"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Item = { id: string; title: string };
type Props = { items: Item[]; title: string; back: { href: string; label: string } };

/** Sticky section index; the active entry is the last section whose top passed the upper third. */
export function DocIndex({ items, title, back }: Props) {
  const [active, setActive] = useState(items[0]?.id ?? "");

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.33;
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      let current = items[0]?.id ?? "";
      for (const item of items) {
        const top = document.getElementById(item.id)?.getBoundingClientRect().top;
        if (top !== undefined && top <= line) current = item.id;
      }
      setActive(atBottom ? (items.at(-1)?.id ?? current) : current);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.cancelAnimationFrame(frame);
    };
  }, [items]);

  const list = (
    <ol className="space-y-px">
      {items.map((item, index) => {
        const current = item.id === active;
        return (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              aria-current={current ? "location" : undefined}
              className={`group flex items-baseline gap-3 border-l py-1.5 pl-3 text-sm transition-colors duration-300 ${
                current
                  ? "border-accent text-fg"
                  : "border-line text-fg-subtle hover:border-fg-muted hover:text-fg-muted"
              }`}
            >
              <span className="label tabular-nums">{String(index + 1).padStart(2, "0")}</span>
              <span>{item.title}</span>
            </a>
          </li>
        );
      })}
    </ol>
  );

  return (
    <>
      <nav
        aria-label={title}
        className="sticky top-8 hidden max-h-[calc(100dvh-6rem)] overflow-y-auto lg:block"
      >
        <Link href={back.href} className="label mb-8 inline-block text-fg-muted hover:text-accent">
          ← {back.label}
        </Link>
        <p className="label mb-3 text-fg-subtle">[ {title} ]</p>
        {list}
      </nav>
      <details className="group border-line border-y py-3 lg:hidden">
        <summary className="label flex cursor-pointer list-none justify-between text-fg-muted">
          <span>[ {title} ]</span>
          <span className="text-fg tabular-nums">
            {String(items.findIndex((item) => item.id === active) + 1).padStart(2, "0")} /{" "}
            {String(items.length).padStart(2, "0")}
          </span>
        </summary>
        <div className="mt-3">{list}</div>
      </details>
    </>
  );
}
