"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, MOTION_OK } from "@/lib/motion";

const QUERY = `(pointer: fine) and ${MOTION_OK}`;

/** Crosshair locked to the pointer and shows the `data-cursor` label of what it hovers. */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("");
  const [active, setActive] = useState(false);
  const [moved, setMoved] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(QUERY);
    const node = dot.current;
    if (!node) return;
    let cleanup = () => {};

    const enable = () => {
      setActive(true);
      document.documentElement.classList.add("custom-cursor-on");
      const x = gsap.quickSetter(node, "x", "px");
      const y = gsap.quickSetter(node, "y", "px");
      let last: { x: number; y: number } | null = null;
      const labelFor = (element: Element | null) => {
        const target = element?.closest("[data-cursor], a, button") ?? null;
        setLabel(target?.getAttribute("data-cursor") ?? (target ? "+" : ""));
      };
      const move = (event: PointerEvent) => {
        x(event.clientX);
        y(event.clientY);
        last = { x: event.clientX, y: event.clientY };
        setMoved(true);
        labelFor(event.target instanceof Element ? event.target : null);
      };
      // Scrolling moves the page under a still pointer without a pointermove.
      let frame = 0;
      const scroll = () => {
        if (frame || !last) return;
        frame = requestAnimationFrame(() => {
          frame = 0;
          if (last) labelFor(document.elementFromPoint(last.x, last.y));
        });
      };
      const leave = () => {
        setLabel("");
        setMoved(false);
        last = null;
      };
      window.addEventListener("pointermove", move, { passive: true });
      window.addEventListener("scroll", scroll, { passive: true });
      document.addEventListener("pointerleave", leave);
      cleanup = () => {
        window.removeEventListener("pointermove", move);
        window.removeEventListener("scroll", scroll);
        cancelAnimationFrame(frame);
        document.removeEventListener("pointerleave", leave);
        document.documentElement.classList.remove("custom-cursor-on");
        setActive(false);
      };
    };
    const onChange = () => {
      cleanup();
      if (media.matches) enable();
    };

    if (media.matches) enable();
    media.addEventListener("change", onChange);
    return () => {
      media.removeEventListener("change", onChange);
      cleanup();
    };
  }, []);

  return (
    <div
      ref={dot}
      aria-hidden="true"
      className={`pointer-events-none fixed top-0 left-0 z-[110] mix-blend-difference ${active && moved ? "" : "hidden"}`}
    >
      <div className="-translate-x-1/2 -translate-y-1/2 relative size-5">
        <span className="absolute top-1/2 left-0 h-px w-full bg-fg" />
        <span className="absolute top-0 left-1/2 h-full w-px bg-fg" />
      </div>
      {label && label !== "+" ? (
        <span className="label absolute top-2 left-4 whitespace-nowrap bg-fg px-1.5 py-0.5 text-ink">
          {label}
        </span>
      ) : null}
    </div>
  );
}
