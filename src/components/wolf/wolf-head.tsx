"use client";

import { useEffect, useRef, useState } from "react";
import { MOTION_OK, whenBooted } from "@/lib/motion";
import type { WolfHandle } from "./wolf-scene";

function whenIdle(callback: () => void): () => void {
  // Safari has no requestIdleCallback.
  if (typeof window.requestIdleCallback === "function") {
    const id = window.requestIdleCallback(callback, { timeout: 1500 });
    return () => window.cancelIdleCallback(id);
  }
  const id = setTimeout(callback, 200);
  return () => clearTimeout(id);
}

// Matches the `xl:` breakpoint that shows the head; smaller screens never download Three.js.
const WIDE = "(min-width: 80rem)";

/** After the load event and one painted frame (the second rAF runs after a paint). */
function afterFirstPaint(callback: () => void): () => void {
  let frame = 0;
  const painted = () => {
    frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(callback);
    });
  };
  if (document.readyState === "complete") painted();
  else window.addEventListener("load", painted, { once: true });
  return () => {
    window.removeEventListener("load", painted);
    cancelAnimationFrame(frame);
  };
}

/**
 * Decorative 3D head. Three.js loads only after the load event, a painted frame, the preloader
 * and an idle callback, so the hero text paints first; under reduced motion it renders one still frame.
 */
export function WolfHead() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const node = canvas.current;
    if (!node) return;
    let handle: WolfHandle | null = null;
    let disposed = false;
    let visible = false;
    let cancelIdle = () => {};
    let cancelBoot = () => {};
    let cancelLoad = () => {};
    let queued = false;
    const media = window.matchMedia(MOTION_OK);
    const wide = window.matchMedia(WIDE);

    const sync = () => handle?.setRunning(visible && !document.hidden && media.matches);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? false;
      sync();
    });

    const start = async () => {
      try {
        const { mountWolf } = await import("./wolf-scene");
        if (disposed) return;
        const mounted = await mountWolf(node, media.matches);
        if (disposed) {
          mounted.dispose();
          return;
        }
        handle = mounted;
        setReady(true);
        observer.observe(node);
      } catch {
        // No WebGL: the hero simply stays without the head.
      }
    };

    const remount = () => {
      handle?.dispose();
      handle = null;
      void start();
    };

    const queue = () => {
      if (queued || !wide.matches) return;
      queued = true;
      cancelLoad = afterFirstPaint(() => {
        cancelBoot = whenBooted(() => {
          cancelIdle = whenIdle(() => void start());
        });
      });
    };

    queue();
    wide.addEventListener("change", queue);
    // Clicking the head itself (not the empty canvas around it) makes it buzz.
    const toDevice = (event: MouseEvent): [number, number] => {
      const rect = node.getBoundingClientRect();
      return [
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -((event.clientY - rect.top) / rect.height) * 2 + 1,
      ];
    };
    const onMove = (event: PointerEvent) => {
      const over = handle?.hits(...toDevice(event)) ?? false;
      if (over && media.matches) node.dataset.cursor = "buzz";
      else delete node.dataset.cursor;
      node.style.cursor = over && media.matches ? "pointer" : "";
    };
    const onClick = (event: MouseEvent) => {
      if (handle?.hits(...toDevice(event))) handle.buzz();
    };
    node.addEventListener("pointermove", onMove);
    node.addEventListener("click", onClick);
    document.addEventListener("visibilitychange", sync);
    media.addEventListener("change", remount);

    return () => {
      disposed = true;
      cancelLoad();
      cancelBoot();
      cancelIdle();
      observer.disconnect();
      node.removeEventListener("pointermove", onMove);
      node.removeEventListener("click", onClick);
      document.removeEventListener("visibilitychange", sync);
      media.removeEventListener("change", remount);
      wide.removeEventListener("change", queue);
      handle?.dispose();
    };
  }, []);

  return (
    <canvas
      ref={canvas}
      className={`block size-full transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-0"}`}
    />
  );
}
