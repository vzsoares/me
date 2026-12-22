import "../globals.css";
import { GeistMono } from "geist/font/mono";
import { GeistPixelSquare } from "geist/font/pixel/square";
import { GeistSans } from "geist/font/sans";
import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { Cursor } from "@/components/cursor";
import { Footer } from "@/components/footer";
import { HudBar } from "@/components/hud-bar";
import { Preloader } from "@/components/preloader";
import { site } from "@/content/site";
import { htmlLang, isLocale, locales } from "@/i18n/config";
import { t } from "@/i18n/messages";
import { BOOT_KEY } from "@/lib/motion-keys";

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return {
    metadataBase: new URL(site.url),
    title: { template: `%s · ${site.name}`, default: site.name },
    description: t(locale, "common").meta.description,
    authors: [{ name: site.name, url: site.url }],
    creator: site.name,
    icons: { icon: "/icon.svg" },
  };
}

export const viewport: Viewport = {
  themeColor: "#0b0b0c",
  colorScheme: "dark",
};

// Runs before first paint: decides whether motion and the preloader are allowed, so the
// server-rendered page never flashes states the user opted out of. The preloader plays only on
// wide screens without Save-Data, where it costs least.
const bootScript = `(function(){var d=document.documentElement;var r=window.matchMedia("(prefers-reduced-motion: reduce)").matches;if(!r)d.classList.add("motion-ok");var s=false;try{s=sessionStorage.getItem("${BOOT_KEY}")==="1"}catch(e){s=false}var c=navigator.connection;var n=!window.matchMedia("(min-width: 64rem)").matches||!!(c&&c.saveData);if(r||s||n)d.classList.add("no-preloader")})();`;

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const common = t(locale, "common");

  return (
    <html
      lang={htmlLang[locale]}
      className={`${GeistSans.variable} ${GeistMono.variable} ${GeistPixelSquare.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: static boot script, no user input */}
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        <noscript>
          <style>{".preloader{display:none}"}</style>
        </noscript>
      </head>
      <body className="bg-ink text-fg">
        <a
          href="#main"
          className="label sr-only z-[120] bg-accent px-3 py-2 text-ink focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          {common.skip}
        </a>
        <Preloader {...common.preloader} />
        <HudBar locale={locale} />
        <main id="main">{children}</main>
        <Footer locale={locale} />
        <Cursor />
      </body>
    </html>
  );
}
