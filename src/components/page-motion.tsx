"use client";

import { type ReactNode, useRef } from "react";
import { gsap, MOTION_OK, ScrollTrigger, SplitText, useGSAP, whenBooted } from "@/lib/motion";

let firstMount = true;

/**
 * Owns every entrance animation on a page. Markup opts in with data attributes:
 * `data-hero` (intro; a CSS animation when the preloader is off, GSAP after it), `data-split` (masked line reveal),
 * `data-reveal` (fade up), `data-scramble` (mono text decode), `data-cells` (cover grid; "scrub"
 * ties it to scroll), `data-parallax` (scroll-linked drift, value = speed) and `data-progress`.
 */
export function PageMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const isFirst = firstMount;
      firstMount = false;
      const html = document.documentElement;
      const mm = gsap.matchMedia();
      let cancelBoot = () => {};

      // `motion-ok` hides animated content via CSS, so it must follow the live preference.
      mm.add("(prefers-reduced-motion: reduce)", () => {
        html.classList.remove("motion-ok");
      });

      mm.add(MOTION_OK, () => {
        html.classList.add("motion-ok", "motion-ready");
        const q = gsap.utils.selector(el);

        if (!isFirst) {
          // From here on the GSAP intro plays behind the wipe instead of the first-load CSS one.
          html.classList.add("navigated");
          gsap.fromTo(
            "[data-wipe]",
            { scaleY: 1, transformOrigin: "top" },
            { scaleY: 0, duration: 0.7, ease: "expo.inOut", transformOrigin: "top" },
          );
        }

        const intro = () => {
          const shown = ["no-preloader", "preloader-timed-out"].some((c) =>
            html.classList.contains(c),
          );
          if (isFirst && shown) return;
          for (const node of q("[data-hero]")) {
            gsap.set(node, { opacity: 1 });
            if (node.hasAttribute("data-hero-split")) {
              SplitText.create(node, {
                type: "lines,words",
                mask: "lines",
                autoSplit: true,
                onSplit: (self) =>
                  gsap.from(self.words, {
                    yPercent: 110,
                    duration: 1.1,
                    ease: "expo.out",
                    stagger: 0.06,
                    delay: isFirst ? 0.1 : 0.35,
                  }),
              });
            } else {
              gsap.from(node, {
                autoAlpha: 0,
                y: 16,
                duration: 0.9,
                ease: "expo.out",
                delay: (isFirst ? 0.45 : 0.6) + Number(node.getAttribute("data-hero") || 0) * 0.08,
              });
            }
          }
        };
        cancelBoot = whenBooted(intro);

        for (const node of q("[data-split]")) {
          gsap.set(node, { opacity: 1 });
          SplitText.create(node, {
            type: "lines",
            mask: "lines",
            autoSplit: true,
            onSplit: (self) =>
              gsap.from(self.lines, {
                yPercent: 105,
                duration: 1,
                ease: "expo.out",
                stagger: 0.08,
                scrollTrigger: { trigger: node, start: "top 88%", once: true },
              }),
          });
        }

        for (const node of q("[data-reveal]")) {
          gsap.fromTo(
            node,
            { autoAlpha: 0, y: 24 },
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.9,
              ease: "expo.out",
              scrollTrigger: { trigger: node, start: "top 90%", once: true },
            },
          );
        }

        for (const node of q("[data-scramble]")) {
          const text = node.textContent ?? "";
          ScrollTrigger.create({
            trigger: node,
            start: "top 92%",
            once: true,
            onEnter: () =>
              gsap.to(node, {
                duration: 0.8,
                scrambleText: { text, chars: "upperCase", speed: 0.5, revealDelay: 0.1 },
              }),
          });
        }

        for (const node of q("[data-parallax]")) {
          const speed = Number(node.getAttribute("data-parallax")) || 0;
          gsap.fromTo(
            node,
            { y: speed * 60 },
            {
              y: -speed * 60,
              ease: "none",
              scrollTrigger: { trigger: node, start: "top bottom", end: "bottom top", scrub: true },
            },
          );
        }

        for (const node of q('[data-cells="scrub"]')) {
          gsap.from(node.querySelectorAll("[data-lit]"), {
            opacity: 0.06,
            ease: "none",
            stagger: { each: 0.01, from: "random" },
            scrollTrigger: { trigger: node, start: "top 95%", end: "center 40%", scrub: 0.4 },
          });
        }

        for (const node of q("[data-progress]")) {
          const bar = node.querySelector("[data-progress-bar]");
          const count = node.querySelector("[data-progress-count]");
          const section = node.closest("section") ?? node;
          if (count) count.textContent = "000%";
          gsap.fromTo(
            bar,
            { scaleX: 0 },
            {
              scaleX: 1,
              ease: "none",
              scrollTrigger: {
                trigger: section,
                start: "top 40%",
                end: "bottom 70%",
                scrub: true,
                onUpdate: (self) => {
                  if (count)
                    count.textContent = `${String(Math.round(self.progress * 100)).padStart(3, "0")}%`;
                },
              },
            },
          );
        }

        for (const node of q('[data-cells]:not([data-cells="scrub"])')) {
          const cells = node.querySelectorAll("[data-lit]");
          gsap.from(cells, {
            opacity: 0,
            duration: 0.01,
            stagger: { each: 0.004, from: "random" },
            scrollTrigger: { trigger: node, start: "top 85%", once: true },
          });
        }

        return () => {
          cancelBoot();
          for (const count of q("[data-progress-count]")) count.textContent = "100%";
        };
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div ref={root}>
      <div
        data-wipe
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[90] origin-top scale-y-0 bg-ink-raised"
      />
      {children}
    </div>
  );
}
