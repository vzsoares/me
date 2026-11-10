import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { ResumeLinks } from "@/components/resume-links";
import {
  certifications,
  education,
  experience,
  languages,
  skills,
  talks,
} from "@/content/experience";
import { formatMonth, presentLabel } from "@/content/site";
import { isLocale } from "@/i18n/config";
import { t } from "@/i18n/messages";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const about = t(locale, "about");
  return pageMetadata({
    locale,
    path: "about",
    title: about.meta.title,
    description: about.meta.description,
    image: "about",
  });
}

function Block({ title, children, id }: { title: string; children: ReactNode; id: string }) {
  return (
    <section aria-labelledby={id} className="page-grid border-line border-t py-10 lg:py-14">
      <h2
        id={id}
        className="label col-span-4 mb-6 text-fg-subtle lg:col-span-3 lg:mb-0"
        data-scramble
      >
        {title}
      </h2>
      <div className="col-span-4 lg:col-span-9">{children}</div>
    </section>
  );
}

export default async function About({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const about = t(locale, "about");

  return (
    <article>
      <header className="page-grid gap-y-8 pt-8 pb-20 lg:pt-10 lg:pb-32">
        <p className="label col-span-4 text-fg-subtle lg:col-span-3" data-hero="0">
          [ {about.label} ]
        </p>
        <h1 className="section-title col-span-4 lg:col-span-9" data-hero data-hero-split>
          {about.title}
        </h1>
        <div className="col-span-4 space-y-5 text-fg-muted leading-relaxed lg:col-span-6 lg:col-start-4">
          {about.intro.map((paragraph, index) => (
            <p key={paragraph.slice(0, 24)} data-hero={String(index + 1)}>
              {paragraph}
            </p>
          ))}
        </div>
      </header>

      <Block id="experience" title={about.experience}>
        <div className="space-y-14">
          {experience.map((company) => (
            <div key={company.name} className="grid gap-6 lg:grid-cols-[14rem_1fr]" data-reveal>
              <div>
                <h3 className="text-2xl tracking-tight">{company.name}</h3>
                <p className="label mt-1 text-fg-subtle">{company.location[locale]}</p>
              </div>
              <ol className="space-y-8">
                {company.roles.map((role) => (
                  <li key={role.start}>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                      <h4 className="font-medium text-lg">
                        {role.title[locale]}
                        {role.end === undefined ? (
                          <span className="label ml-3 inline-block border border-accent px-1.5 py-0.5 align-middle text-accent">
                            {about.current}
                          </span>
                        ) : null}
                      </h4>
                      <p className="label text-fg-muted tabular-nums">
                        {formatMonth(role.start, locale)} —{" "}
                        {role.end ? formatMonth(role.end, locale) : presentLabel[locale]} ·{" "}
                        {role.kind[locale]}
                      </p>
                    </div>
                    <ul className="mt-3 space-y-2 text-fg-muted text-sm leading-relaxed">
                      {[...role.bullets[locale], ...(role.siteBullets?.[locale] ?? [])].map(
                        (bullet) => (
                          <li key={bullet} className="grid grid-cols-[1.25rem_1fr]">
                            <span aria-hidden="true" className="text-accent">
                              ▪
                            </span>
                            <span>{bullet}</span>
                          </li>
                        ),
                      )}
                    </ul>
                    {role.skills.length > 0 ? (
                      <ul className="mt-4 flex flex-wrap gap-1.5">
                        {role.skills.map((skill) => (
                          <li
                            key={skill}
                            className="label border border-line px-1.5 py-0.5 text-fg-muted"
                          >
                            {skill}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </Block>

      <Block id="skills" title={about.skills}>
        <dl className="grid gap-8 sm:grid-cols-2">
          {skills.map((group) => (
            <div key={group.group.en} data-reveal>
              <dt className="mb-2 font-medium">{group.group[locale]}</dt>
              <dd className="text-fg-muted text-sm leading-relaxed">{group.items.join(" · ")}</dd>
            </div>
          ))}
        </dl>
      </Block>

      <Block id="talks" title={about.talks}>
        <ul className="border-line border-t">
          {talks.map((talk) => (
            <li
              key={talk.title.en}
              className="grid gap-1 border-line border-b py-4 lg:grid-cols-[1fr_auto] lg:items-baseline"
              data-reveal
            >
              <div>
                <p className="text-lg tracking-tight">{talk.title[locale]}</p>
                <p className="label mt-1 text-fg-subtle">
                  {talk.event} · {talk.date.length > 4 ? formatMonth(talk.date, locale) : talk.date}
                </p>
              </div>
              {talk.href ? (
                <a
                  href={talk.href}
                  target="_blank"
                  rel="noopener"
                  data-cursor={about.watch}
                  className="label text-fg-muted hover:text-accent"
                >
                  {about.watch} ↗
                </a>
              ) : null}
            </li>
          ))}
        </ul>
      </Block>

      <Block id="certifications" title={about.certs}>
        <ul className="grid gap-4 sm:grid-cols-2">
          {certifications.map((cert) => (
            <li key={cert.name} className="frame border border-line p-4" data-reveal>
              <p className="font-medium">{cert.name}</p>
              <p className="label mt-2 text-fg-subtle">
                {cert.issuer} · {formatMonth(cert.date, locale)}
              </p>
            </li>
          ))}
        </ul>
      </Block>

      <Block id="education" title={`${about.education} / ${about.languages}`}>
        <div className="grid gap-8 sm:grid-cols-2">
          <ul className="space-y-3">
            {education.map((item) => (
              <li key={item.school}>
                <p className="font-medium">{item.degree[locale]}</p>
                <p className="label mt-1 text-fg-subtle">
                  {item.school} · {item.status[locale]}
                </p>
              </li>
            ))}
          </ul>
          <dl className="space-y-3">
            {languages.map((language) => (
              <div
                key={language.name.en}
                className="flex justify-between gap-4 border-line border-b pb-2"
              >
                <dt>{language.name[locale]}</dt>
                <dd className="label text-fg-muted">{language.level[locale]}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Block>

      <Block id="resume" title={about.resume}>
        <p className="mb-5 text-fg-muted">{about.resumeLead}</p>
        <ResumeLinks locale={locale} />
      </Block>
    </article>
  );
}
