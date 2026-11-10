import "./globals.css";
import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import type { Metadata } from "next";
import { htmlLang, locales } from "@/i18n/config";
import { messages } from "@/i18n/messages";

export const metadata: Metadata = { title: "404", robots: { index: false } };

export default function GlobalNotFound() {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body className="flex min-h-dvh flex-col justify-between bg-ink p-5 text-fg">
        <p className="label text-fg-subtle">me.zenhalab.com</p>
        <div className="grid gap-12 lg:grid-cols-2">
          {locales.map((locale) => {
            const copy = messages[locale].common.notFound;
            return (
              <section key={locale} lang={htmlLang[locale]}>
                <h1 className="section-title">{copy.title}</h1>
                <p className="mt-4 text-fg-muted">{copy.body}</p>
                <a href={`/${locale}/`} className="label mt-6 inline-block text-accent">
                  ← {copy.back}
                </a>
              </section>
            );
          })}
        </div>
        <span className="font-mono text-fg-subtle text-xs">404</span>
      </body>
    </html>
  );
}
