"use client";

import { useEffect, useReducer, useRef } from "react";
import type { Slide } from "@/content/talks";
import { slideHash, slideReducer } from "@/lib/talks";

type Labels = { region: string; prev: string; next: string; count: string };

const SWIPE_PX = 48;

export function SlideViewer({ slides, labels }: { slides: Slide[]; labels: Labels }) {
  const [state, dispatch] = useReducer(slideReducer, { index: 0, count: slides.length });
  const touch = useRef<{ x: number; y: number } | null>(null);
  const synced = useRef(false);

  useEffect(() => {
    const read = () => dispatch({ type: "hash", hash: window.location.hash });
    read();
    synced.current = true;
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  useEffect(() => {
    if (!synced.current) return;
    if (state.index > 0 || window.location.hash.startsWith("#slide="))
      window.history.replaceState(null, "", slideHash(state.index));
  }, [state.index]);

  const slide = slides[state.index];
  if (!slide) return null;

  return (
    <section
      aria-roledescription="carousel"
      aria-label={labels.region}
      // biome-ignore lint/a11y/noNoninteractiveTabindex: arrow keys need focus on the region
      tabIndex={0}
      className="border border-line outline-none focus-visible:border-accent"
      onKeyDown={(event) => {
        if (event.altKey || event.metaKey || event.ctrlKey) return;
        if (event.key === "ArrowRight") dispatch({ type: "next" });
        else if (event.key === "ArrowLeft") dispatch({ type: "prev" });
        else if (event.key === "Home") dispatch({ type: "go", index: 0 });
        else if (event.key === "End") dispatch({ type: "go", index: state.count - 1 });
        else return;
        event.preventDefault();
      }}
      onTouchStart={(event) => {
        const point = event.touches[0];
        touch.current = point ? { x: point.clientX, y: point.clientY } : null;
      }}
      onTouchEnd={(event) => {
        const start = touch.current;
        const end = event.changedTouches[0];
        touch.current = null;
        if (!start || !end) return;
        const dx = end.clientX - start.x;
        if (Math.abs(dx) < SWIPE_PX || Math.abs(dx) < Math.abs(end.clientY - start.y)) return;
        dispatch({ type: dx < 0 ? "next" : "prev" });
      }}
    >
      <div aria-live="polite" className="flex min-h-72 flex-col justify-center gap-5 p-6 lg:p-12">
        <h3 className="text-2xl tracking-tight lg:text-4xl">{slide.title}</h3>
        {slide.lines.length > 0 ? (
          <ul className="space-y-2 text-fg-muted leading-relaxed lg:text-lg">
            {slide.lines.map((line, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: static list, lines may repeat
              <li key={`${i}-${line}`}>{line}</li>
            ))}
          </ul>
        ) : null}
      </div>
      <div className="label flex items-center justify-between border-line border-t px-4 py-3 text-fg-muted">
        <button
          type="button"
          className="px-2 py-1 hover:text-accent disabled:opacity-40"
          disabled={state.index === 0}
          onClick={() => dispatch({ type: "prev" })}
        >
          ← {labels.prev}
        </button>
        <span>
          {labels.count
            .replace("{n}", String(state.index + 1))
            .replace("{total}", String(state.count))}
        </span>
        <button
          type="button"
          className="px-2 py-1 hover:text-accent disabled:opacity-40"
          disabled={state.index === state.count - 1}
          onClick={() => dispatch({ type: "next" })}
        >
          {labels.next} →
        </button>
      </div>
    </section>
  );
}
