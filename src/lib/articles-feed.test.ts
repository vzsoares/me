import { describe, expect, test } from "bun:test";
import type { Article } from "@/content/types";
import { buildFeed, escapeXml, rfc822 } from "./articles-feed";

function article(slug: string, date: string, over: Partial<Article> = {}): Article {
  return {
    slug,
    date,
    draft: false,
    cover: { glyph: "x", seed: 1, hue: "accent" },
    title: { en: `T ${slug}`, pt: `Título ${slug}` },
    summary: { en: `S ${slug}`, pt: `Resumo ${slug}` },
    tags: ["AWS"],
    body: { en: [], pt: [] },
    ...over,
  };
}

const text = { title: "Articles", description: "Notes" };

describe("buildFeed", () => {
  test("escapes XML in titles, summaries and tags", () => {
    const tricky = article("a", "2026-11-09", {
      title: { en: 'A & B <c> "d"', pt: "x" },
      summary: { en: "it's <b>", pt: "x" },
      tags: ["R&D"],
    });
    const xml = buildFeed("en", [tricky], text);
    expect(xml).toContain("<title>A &amp; B &lt;c&gt; &quot;d&quot;</title>");
    expect(xml).toContain("<description>it&apos;s &lt;b&gt;</description>");
    expect(xml).toContain("<category>R&amp;D</category>");
    expect(xml).not.toContain("<b>");
  });

  test("uses absolute locale URLs", () => {
    const xml = buildFeed("pt", [article("a", "2026-11-09")], text);
    expect(xml).toContain("<link>https://me.zenhalab.com/pt/articles/a/</link>");
    expect(xml).toContain('<guid isPermaLink="true">https://me.zenhalab.com/pt/articles/a/</guid>');
    expect(xml).toContain('href="https://me.zenhalab.com/pt/articles/feed.xml"');
    expect(xml).toContain("<title>Título a</title>");
    expect(xml).toContain("<language>pt-BR</language>");
  });

  test("dates are RFC 822", () => {
    expect(rfc822("2026-11-09")).toBe("Mon, 09 Nov 2026 00:00:00 GMT");
    const xml = buildFeed("en", [article("a", "2026-11-09")], text);
    expect(xml).toContain("<pubDate>Mon, 09 Nov 2026 00:00:00 GMT</pubDate>");
    expect(xml).toContain("<lastBuildDate>Mon, 09 Nov 2026 00:00:00 GMT</lastBuildDate>");
  });

  test("drafts are absent", () => {
    const xml = buildFeed(
      "en",
      [article("pub", "2026-11-09"), article("wip", "2026-12-01", { draft: true })],
      text,
    );
    expect(xml).toContain("articles/pub/");
    expect(xml).not.toContain("wip");
  });

  test("empty feed has no items or lastBuildDate", () => {
    const xml = buildFeed("en", [], text);
    expect(xml).not.toContain("<item>");
    expect(xml).not.toContain("lastBuildDate");
  });

  test("escapeXml handles all five characters", () => {
    expect(escapeXml(`&<>"'`)).toBe("&amp;&lt;&gt;&quot;&apos;");
  });
});
