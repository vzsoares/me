import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

type Value = { value: string; multiValue?: { value: string }[] };
type Request = { uri: string; querystring: Record<string, Value> };
type Response = { statusCode: number; headers: { location: { value: string } } };

// The CloudFront runtime has no modules, so the file is loaded as a script and `handler` pulled out.
const source = readFileSync(join(import.meta.dir, "viewer-request.js"), "utf8");
const handler: (event: { request: Request }) => Request | Response = new Function(
  `${source}\nreturn handler;`,
)();

function run(uri: string, querystring: Record<string, Value> = {}) {
  return handler({ request: { uri, querystring } });
}

describe("viewer-request", () => {
  test("root goes to English with a temporary redirect, keeping the query", () => {
    expect(run("/", { utm_source: { value: "li" } })).toMatchObject({
      statusCode: 302,
      headers: { location: { value: "/en/?utm_source=li" } },
    });
  });

  test("a repeated query parameter keeps every value, and an empty one keeps its name", () => {
    const tag = { value: "a", multiValue: [{ value: "a" }, { value: "b" }] };
    expect(run("/", { tag, draft: { value: "" } })).toMatchObject({
      headers: { location: { value: "/en/?tag=a&tag=b&draft" } },
    });
  });

  // Bun runs for...of, CloudFront refuses the whole file: only the source can show it here.
  test("uses no for...of, which the CloudFront runtime rejects", () => {
    const code = source.replace(/\/\/.*$/gm, "");
    expect(code).not.toMatch(/\bfor\s*\([^;)]*\bof\b/);
  });

  test("directory paths serve their index.html", () => {
    expect(run("/pt/projects/shortener/")).toMatchObject({
      uri: "/pt/projects/shortener/index.html",
    });
  });

  test("paths without a trailing slash redirect to the canonical URL", () => {
    expect(run("/en/about")).toMatchObject({
      statusCode: 301,
      headers: { location: { value: "/en/about/" } },
    });
  });

  test("files pass through untouched", () => {
    for (const uri of [
      "/resume/vinicius-zenha-resume-en.pdf",
      "/_next/static/chunks/a.js",
      "/og/en/home.png",
    ]) {
      expect(run(uri)).toMatchObject({ uri });
    }
  });
});
