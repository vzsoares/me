import { ImageResponse } from "next/og";
import { articles } from "@/content/articles";
import { documentedProjects } from "@/content/projects";
import { site } from "@/content/site";
import { isLocale, type Locale, locales } from "@/i18n/config";
import { t } from "@/i18n/messages";
import { color } from "@/lib/tokens";

export const dynamic = "force-static";
export const dynamicParams = false;

type Card = { kicker: string; title: string };

function cards(locale: Locale): Record<string, Card> {
  const home = t(locale, "home");
  const about = t(locale, "about");
  const common = t(locale, "common");
  const entries: [string, Card][] = [
    ["home", { kicker: home.hero.role, title: site.name }],
    ["about", { kicker: about.label, title: about.title }],
    ...documentedProjects.map((project): [string, Card] => [
      `projects-${project.slug}`,
      { kicker: common.nav.work, title: project.doc?.[locale].title ?? project.name },
    ]),
    ...articles.map((article): [string, Card] => [
      `articles-${article.slug}`,
      { kicker: common.nav.articles, title: article.title[locale] },
    ]),
  ];
  return Object.fromEntries(entries);
}

export function generateStaticParams() {
  return locales.flatMap((locale) =>
    Object.keys(cards(locale)).map((slug) => ({ locale, image: `${slug}.png` })),
  );
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ locale: string; image: string }> },
) {
  const { locale, image } = await params;
  const card = isLocale(locale) ? cards(locale)[image.replace(/\.png$/, "")] : undefined;
  if (!card) return new Response("Not found", { status: 404 });

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 64,
        background: color.ink,
        color: color.fg,
        fontFamily: "monospace",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: 22,
          color: color.fgMuted,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 14, height: 14, background: color.accent }} />
          <span>me.zenhalab.com</span>
        </div>
        <span>{card.kicker.toUpperCase()}</span>
      </div>
      <div
        style={{
          display: "flex",
          fontSize: card.title.length > 40 ? 64 : 92,
          lineHeight: 1,
          letterSpacing: -3,
        }}
      >
        {card.title}
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: 22,
          color: color.fgSubtle,
        }}
      >
        <span>{site.name}</span>
        <span>AWS · TERRAFORM · TYPESCRIPT · GO</span>
      </div>
    </div>,
    { width: 1200, height: 630 },
  );
}
