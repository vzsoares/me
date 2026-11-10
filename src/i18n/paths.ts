import type { Locale } from "./config";

export function swapLocale(pathname: string, target: Locale): string {
  const parts = pathname.split("/");
  parts[1] = target;
  return parts.join("/") || `/${target}/`;
}
