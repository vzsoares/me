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
        // The hero is already on screen; PageMotion must not hide and replay it.
        document.documentElement.classList.add("preloader-timed-out");
        gsap.set(el, { display: "none" });
        finish();
        return;
      }
      const counter = { value: 0 };
      const count = el.querySelector("[data-count]");
      const tl = gsap.timeline({ defaults: { ease: "power2.out" } });
      tl.set(el, { animation: "none" })
        .to("[data-cmd]", {
          duration: 0.3,
          scrambleText: { text: `$ ${cmd}`, chars: "01", speed: 0.8 },
        })
        .fromTo(
          "[data-line]",
          { x: -8, autoAlpha: 0 },
          { autoAlpha: 1, x: 0, stagger: 0.1, duration: 0.2 },
          0.15,
        )
        .to(
          counter,
          {
            value: 100,
            duration: 0.6,
            ease: "power3.inOut",
            onUpdate: () => {
              if (count) count.textContent = String(Math.round(counter.value)).padStart(3, "0");
            },
          },
          0.05,
        )
        .to("[data-bar]", { scaleX: 1, duration: 0.6, ease: "power3.inOut" }, 0.05)
        .fromTo("[data-done]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.1 })
        .add(finish)
        .to(el, { yPercent: -100, duration: 0.45, ease: "expo.inOut" })
        .set(el, { display: "none" });

      // Any input skips the intro; jumping to the end still fires `finish`.
      const events = ["pointerdown", "keydown", "wheel"] as const;
      const skip = () => {
        for (const type of events) window.removeEventListener(type, skip);
        tl.progress(1);
      };
      for (const type of events) window.addEventListener(type, skip, { passive: true });
      return () => {
        for (const type of events) window.removeEventListener(type, skip);
      };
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
        <p data-line className="invisible">
          + {line1}
        </p>
        <p data-line className="invisible">
          + {line2}
        </p>
        <p data-done className="invisible text-accent">
          {done}
        </p>
      </div>
      <div className="flex items-end justify-between gap-6">
        <div className="h-px flex-1 bg-line">
          <div data-bar className="h-px origin-left bg-accent" style={{ transform: "scaleX(0)" }} />
        </div>
        <p data-count className="font-pixel text-6xl tabular-nums leading-none lg:text-8xl">
          000
        </p>
      </div>
    </div>
  );
}
