"use client";

import { useEffect, useState } from "react";
import { site } from "@/content/site";

const format = new Intl.DateTimeFormat("en-GB", {
  timeZone: site.timeZone,
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

/** Renders a fixed-width placeholder on the server so hydration never shifts the bar. */
export function Clock({ label }: { label: string }) {
  const [now, setNow] = useState<string | null>(null);

  useEffect(() => {
    const update = () => setNow(format.format(new Date()));
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <p className="label tabular-nums" title={label}>
      <span className="sr-only">{label}: </span>
      <span>{now ?? "--:--:--"}</span> <span className="text-fg-subtle">BHZ, UTC−3</span>
    </p>
  );
}
