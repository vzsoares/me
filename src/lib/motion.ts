"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { BOOT_EVENT } from "./motion-keys";

gsap.registerPlugin(ScrollTrigger, SplitText, ScrambleTextPlugin, useGSAP);

export { BOOT_EVENT, BOOT_KEY } from "./motion-keys";
export { gsap, ScrollTrigger, SplitText, useGSAP };

export const MOTION_OK = "(prefers-reduced-motion: no-preference)";

export function motionAllowed(): boolean {
  return document.documentElement.classList.contains("motion-ok");
}

/** Resolves once the preloader is gone (immediately when it never ran). */
export function whenBooted(callback: () => void): () => void {
  const root = document.documentElement;
  if (root.classList.contains("no-preloader") || root.classList.contains("booted")) {
    callback();
    return () => {};
  }
  window.addEventListener(BOOT_EVENT, callback, { once: true });
  return () => window.removeEventListener(BOOT_EVENT, callback);
}
