import { expect, test } from "bun:test";
import { swapLocale } from "./paths";

test("swapLocale keeps the rest of the path", () => {
  expect(swapLocale("/en/projects/shortener/", "pt")).toBe("/pt/projects/shortener/");
  expect(swapLocale("/pt/", "en")).toBe("/en/");
});
