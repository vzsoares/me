import { createHash } from "node:crypto";
import { join } from "node:path";
import type { Locale } from "@/i18n/config";
import { renderResume } from "./resume-template";

export const resumeLockPath = join(import.meta.dir, "../content/resume.lock.json");

export function resumeHash(locale: Locale): string {
  return createHash("sha256").update(renderResume(locale)).digest("hex").slice(0, 16);
}
