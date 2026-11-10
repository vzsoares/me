import { describe, expect, test } from "bun:test";
import { messages } from "./messages";

function leaves(value: unknown, prefix = ""): [string, unknown][] {
  if (Array.isArray(value)) return value.flatMap((item, i) => leaves(item, `${prefix}[${i}]`));
  if (value !== null && typeof value === "object") {
    return Object.entries(value).flatMap(([key, child]) =>
      leaves(child, prefix ? `${prefix}.${key}` : key),
    );
  }
  return [[prefix, value]];
}

describe("messages", () => {
  test("PT has exactly the EN keys", () => {
    const paths = (locale: "en" | "pt") =>
      leaves(messages[locale])
        .map(([path]) => path)
        .sort();
    expect(paths("pt")).toEqual(paths("en"));
  });

  test("no empty strings", () => {
    for (const locale of ["en", "pt"] as const) {
      const empty = leaves(messages[locale]).filter(([, value]) => value === "");
      expect(empty).toEqual([]);
    }
  });
});
