import Link from "next/link";
import { site, socials } from "@/content/site";
import type { Locale } from "@/i18n/config";
import { t } from "@/i18n/messages";

export function Footer({ locale }: { locale: Locale }) {
  const common = t(locale, "common");
  const year = new Date().getFullYear();
  const pages = [
    { href: `/${locale}/`, label: common.nav.home },
    { href: `/${locale}/#work`, label: common.nav.work },
    { href: `/${locale}/articles/`, label: common.nav.articles },
    { href: `/${locale}/talks/`, label: common.nav.talks },
    { href: `/${locale}/repos/`, label: common.nav.repos },
    { href: `/${locale}/about/`, label: common.nav.about },
  ];

  return (
    <footer id="contact" className="bg-paper pt-16 pb-24 text-paper-ink lg:pt-24">
      <div className="page-grid gap-y-12">
        <div className="col-span-4 lg:col-span-3">
          <p className="label text-paper-muted">{common.footer.lead}</p>
          <p className="label mt-4 flex gap-2">
            <span aria-hidden="true" className="mt-[0.3em] size-1.5 shrink-0 bg-accent" />
            {common.footer.b2b}
          </p>
        </div>
        <div className="col-span-4 lg:col-span-9">
          <p className="text-[clamp(1.5rem,6.4vw,5.5rem)] text-paper-muted leading-[0.95] tracking-[-0.045em]">
            {common.footer.kicker}
          </p>
          <a
            href={`mailto:${site.email}`}
            data-cursor="mail"
            className="link-wipe block w-fit text-[clamp(1.5rem,6.4vw,5.5rem)] leading-[0.95] tracking-[-0.045em]"
          >
            {site.email}
          </a>
        </div>

        <div className="col-span-2 lg:col-span-3">
          <p className="label mb-3 text-paper-muted">[ {common.footer.pages} ]</p>
          <ul className="label">
            {pages.map((page) => (
              <li key={page.href}>
                <Link href={page.href} className="link-wipe inline-block bg-origin-content py-1.5">
                  {page.label}
                </Link>
              </li>
            ))}
            <li>
              <a
                href={site.resume[locale]}
                target="_blank"
                rel="noopener"
                type="application/pdf"
                data-cursor={common.resume.open}
                className="link-wipe inline-block bg-origin-content py-1.5"
              >
                {common.resume.label} ↗
              </a>
            </li>
          </ul>
        </div>
        <div className="col-span-2 lg:col-span-3">
          <p className="label mb-3 text-paper-muted">[ {common.footer.socials} ]</p>
          <ul className="label">
            {socials.map((social) => (
              <li key={social.href}>
                <a
                  href={social.href}
                  rel="me noopener"
                  target="_blank"
                  className="link-wipe inline-block bg-origin-content py-1.5"
                >
                  {social.label} ↗
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="notch col-span-4 flex min-h-56 flex-col justify-between gap-10 bg-paper-ink p-6 text-fg lg:col-span-6 lg:p-8">
          <p className="label text-fg-muted">me.zenhalab.com</p>
          <div className="flex items-end justify-between gap-4">
            <span className="font-pixel text-5xl leading-none lg:text-7xl">vz</span>
            <p className="label text-right text-fg-muted">
              © {year} {site.name}
              <br />
              {common.footer.rights}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
