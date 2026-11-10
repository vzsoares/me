"use client";

import { useRef } from "react";
import { BOOT_EVENT, BOOT_KEY, gsap, useGSAP } from "@/lib/motion";

type Props = { cmd: string; line1: string; line2: string; done: string };

function finish() {
  document.documentElement.classList.add("booted");
  try {
    sessionStorage.setItem(BOOT_KEY, "1");
  } catch {}
  window.dispatchEvent(new Event(BOOT_EVENT));
}

export function Preloader({ cmd, line1, line2, done }: Props) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      if (document.documentElement.classList.contains("no-preloader")) {
        document.documentElement.classList.add("booted");
        return;
      }
      // The CSS fallback already hid it (slow hydration); clearing `animation` would replay it.
      if (getComputedStyle(el).visibility === "hidden") {
        gsap.set(el, { display: "none" });
        finish();
        return;
      }
      const counter = { value: 0 };
      const count = el.querySelector("[data-count]");
      const tl = gsap.timeline({ defaults: { ease: "power2.out" } });
      tl.set(el, { animation: "none" })
        .to("[data-cmd]", {
          duration: 0.5,
          scrambleText: { text: `$ ${cmd}`, chars: "01", speed: 0.6 },
        })
        .from("[data-line]", { autoAlpha: 0, x: -8, stagger: 0.18, duration: 0.25 }, "-=0.1")
        .to(
          counter,
          {
            value: 100,
            duration: 0.9,
            ease: "power3.inOut",
            onUpdate: () => {
              if (count) count.textContent = String(Math.round(counter.value)).padStart(3, "0");
            },
          },
          0.15,
        )
        .fromTo(
          "[data-bar]",
          { scaleX: 0 },
          { scaleX: 1, duration: 0.9, ease: "power3.inOut" },
          0.15,
        )
        .from("[data-done]", { autoAlpha: 0, duration: 0.2 })
        .add(finish, "+=0.1")
        .to(el, { yPercent: -100, duration: 0.8, ease: "expo.inOut" }, "<")
        .set(el, { display: "none" });
    },
    { scope: root },
  );

  return (
    <div
      ref={root}
      aria-hidden="true"
      className="preloader fixed inset-0 z-[100] flex flex-col justify-between bg-ink p-4 lg:p-5"
    >
      <div className="label space-y-1.5 text-fg-muted">
        <p data-cmd className="text-fg">
          $ {cmd}
        </p>
        <p data-line>+ {line1}</p>
        <p data-line>+ {line2}</p>
        <p data-done className="text-accent">
          {done}
        </p>
      </div>
      <div className="flex items-end justify-between gap-6">
        <div className="h-px flex-1 bg-line">
          <div data-bar className="h-px origin-left bg-accent" />
        </div>
        <p data-count className="font-pixel text-6xl tabular-nums leading-none lg:text-8xl">
          100
        </p>
      </div>
    </div>
  );
}
