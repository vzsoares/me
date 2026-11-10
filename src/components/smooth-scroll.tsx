"use client";

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { gsap, MOTION_OK, ScrollTrigger } from "@/lib/motion";

let lenis: Lenis | null = null;

export function SmoothScroll() {
  const pathname = usePathname();
  // True on first load and back/forward, where the browser restores the scroll position.
  const restoring = useRef(true);

  useEffect(() => {
    const onPopState = () => {
      restoring.current = true;
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    const media = window.matchMedia(MOTION_OK);
    let tick: ((time: number) => void) | null = null;

    const start = () => {
      lenis = new Lenis({ anchors: { offset: -24 }, lerp: 0.11 });
      lenis.on("scroll", ScrollTrigger.update);
      tick = (time: number) => lenis?.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    };
    const stop = () => {
      if (tick) gsap.ticker.remove(tick);
      lenis?.destroy();
      lenis = null;
    };
    const onChange = () => (media.matches ? start() : stop());

    if (media.matches) start();
    media.addEventListener("change", onChange);
    return () => {
      media.removeEventListener("change", onChange);
      stop();
    };
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: runs on every route change
  useEffect(() => {
    const keep = restoring.current || window.location.hash !== "";
    restoring.current = false;
    if (keep) return;
    lenis?.scrollTo(0, { immediate: true, force: true });
    ScrollTrigger.refresh();
  }, [pathname]);

  return null;
}
