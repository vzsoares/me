import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Cover } from "@/components/cover";
import { ExperienceSummary } from "@/components/experience-summary";
import { ResumeLinks } from "@/components/resume-links";
import { SectionHead } from "@/components/section-head";
import { TalkRow } from "@/components/talk-row";
import { WolfHead } from "@/components/wolf/wolf-head";
import { readingMinutes, sortedPublished } from "@/content/articles";
import { projects } from "@/content/projects";
import { repos } from "@/content/repos";
import { formatMonth, localePath } from "@/content/site";
import { talks } from "@/content/talks";
import { isLocale } from "@/i18n/config";
import { t } from "@/i18n/messages";
import { pageMetadata } from "@/lib/seo";
import { sortTalks } from "@/lib/talks";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const home = t(locale, "home");
  return pageMetadata({
    locale,
    path: "",
    title: home.meta.title,
    description: home.meta.description,
    image: "home",
    absoluteTitle: true,
  });
}

const offsets = ["lg:mt-0", "lg:mt-40", "lg:mt-20"];
// Scroll speed per card; the middle card drifts most so the stagger opens up while scrolling.
const drift = ["0.5", "1.4", "0.9"];
const more = "label mt-6 inline-block py-3 text-fg-muted hover:text-accent";

export default async function Home({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const home = t(locale, "home");
  const doc = t(locale, "doc");
  const published = sortedPublished();
  const latestTalks = sortTalks(talks).slice(0, 3);
  const sections = [
    { key: "work", href: "#work", count: projects.length, ...home.index.work },
    {
      key: "articles",
      href: localePath(locale, "articles"),
      count: published.length,
      ...home.index.articles,
    },
    { key: "talks", href: localePath(locale, "talks"), count: talks.length, ...home.index.talks },
    { key: "repos", href: localePath(locale, "repos"), count: repos.length, ...home.index.repos },
  ].filter((entry) => entry.count > 0);

  return (
    <>
      <section
        aria-labelledby="hero-name"
        className="frame flex min-h-[calc(100svh-3rem)] flex-col justify-between gap-y-8 pt-6 pb-8 [--frame-inset:0.5rem] lg:[--frame-inset:0.75rem]"
      >
        <div
          aria-hidden="true"
          className="absolute top-[2%] right-0 z-10 hidden aspect-square w-[min(40vw,660px)] xl:block"
        >
          <WolfHead />
        </div>
        <div className="page-grid gap-y-2">
          <p className="label col-span-2 text-fg-subtle lg:col-span-3" data-hero="0">
            <span className="mr-2 inline-block size-1.5 bg-accent align-middle" />
            me.zenhalab.com
          </p>
          <p
            className="label col-span-2 text-right text-fg-muted lg:col-span-9 lg:text-left"
            data-hero="1"
          >
            {home.hero.role} — {home.hero.location}
          </p>
        </div>

        <div className="page-grid">
          <h1
            id="hero-name"
            className="display col-span-4 lg:col-span-12 lg:col-start-1"
            data-hero
            data-hero-split
          >
            Vinicius
            <br />
            <span className="lg:pl-[25%]">Zenha</span>
          </h1>
        </div>

        <div className="page-grid gap-y-8">
          <dl className="order-last col-span-4 grid grid-cols-3 gap-3 lg:order-none lg:col-span-3 lg:grid-cols-1 lg:gap-4">
            {home.hero.stats.map((stat, index) => (
              <div
                key={stat.value}
                className="flex flex-col-reverse justify-end"
                data-hero={String(index + 2)}
              >
                <dt className="mt-1 text-fg-muted text-sm leading-snug">{stat.label}</dt>
                <dd className="font-pixel text-2xl text-accent leading-none lg:text-3xl">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
          <div className="col-span-4 lg:col-span-5 lg:col-start-4" data-hero="3">
            <p className="max-w-2xl text-2xl text-fg tracking-tight lg:text-3xl">
              {home.hero.lead}
            </p>
            <p className="mt-4 max-w-xl text-fg-muted leading-relaxed">{home.hero.bio}</p>
            <div className="mt-6">
              <ResumeLinks locale={locale} variant="outline">
                <a
                  href="#work"
                  className="label border border-fg bg-fg px-4 py-3.5 text-ink transition-colors hover:border-accent hover:bg-accent"
                >
                  {home.hero.work}
                </a>
              </ResumeLinks>
            </div>
          </div>
          <a
            href="#index"
            className="label hidden lg:col-span-2 lg:col-start-11 items-center justify-end gap-3 self-end text-fg-muted hover:text-fg lg:flex"
            data-hero="4"
          >
            <span className="relative block h-8 w-px overflow-hidden bg-line">
              <span className="absolute inset-x-0 top-0 h-1/2 animate-[scroll-cue_1.8s_ease-in-out_3] bg-accent motion-reduce:hidden" />
            </span>
            {home.hero.scroll}
          </a>
        </div>
      </section>

      <nav id="index" aria-label={home.index.label} className="pt-8 pb-28 lg:pt-12 lg:pb-40">
        <ul className="page-grid">
          {sections.map((entry) => (
            <li key={entry.key} className="col-span-4 lg:col-span-3" data-reveal>
              <Link
                href={entry.href}
                className="group block h-full border-line border-t py-6 transition-colors hover:border-accent"
              >
                <span className="flex items-baseline justify-between gap-4">
                  <span className="text-2xl tracking-tight transition-colors group-hover:text-accent lg:text-3xl">
                    {entry.title}
                  </span>
                  <span className="font-pixel text-accent text-xl tabular-nums">
                    {String(entry.count).padStart(2, "0")}
                  </span>
                </span>
                <span className="mt-2 block text-fg-muted leading-relaxed">{entry.line}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <section aria-labelledby="work" className="pb-28 lg:pb-40">
        <SectionHead id="work" index="01 / 04" label={home.work.label} tags={home.work.tags} />
        <div>
          <div data-progress className="sticky top-0 z-10 mb-10 bg-ink/85 backdrop-blur-md">
            <div className="page-grid label h-8 items-center text-fg-subtle">
              <span className="col-span-2 lg:col-span-3">[ {home.work.progress} ]</span>
              <span
                data-progress-count
                className="col-span-2 text-right text-fg tabular-nums lg:col-span-9"
              >
                100%
              </span>
            </div>
            <div className="h-px bg-line">
              <div data-progress-bar className="h-px origin-left bg-accent" />
            </div>
          </div>
          <ul className="page-grid gap-y-16">
            {projects.map((project, index) => {
              const href = project.doc
                ? localePath(locale, `projects/${project.slug}`)
                : project.repo;
              const external = !project.doc;
              return (
                <li
                  key={project.slug}
                  data-parallax={drift[index % drift.length]}
                  className={`col-span-4 ${offsets[index % offsets.length]}`}
                >
                  <article className="group grid gap-x-6 transition-transform duration-500 ease-[var(--ease-out-expo)] motion-safe:focus-within:-translate-y-2 motion-safe:hover:-translate-y-2 md:grid-cols-[1fr_16rem] lg:block">
                    <div className="md:col-start-1">
                      <h3 className="text-2xl tracking-tight transition-colors duration-300 group-focus-within:text-accent group-hover:text-accent lg:text-3xl">
                        <Link
                          href={href}
                          data-cursor={external ? `${home.work.repo} ↗` : home.work.read}
                          {...(external ? { target: "_blank", rel: "noopener" } : {})}
                          className="link-wipe"
                        >
                          {project.name}
                        </Link>
                      </h3>
                      <p className="mt-2 text-base text-fg-muted leading-relaxed lg:text-sm">
                        {project.summary[locale]}
                      </p>
                      <p className="label mt-4 flex items-center justify-between text-fg-subtle">
                        <span>
                          {project.year} · {project.doc ? home.work.read : `${home.work.repo} ↗`}
                        </span>
                        <span
                          aria-hidden="true"
                          className="text-accent opacity-0 transition-opacity duration-300 group-focus-within:opacity-100 group-hover:opacity-100"
                        >
                          +
                        </span>
                      </p>
                    </div>
                    <Link
                      href={href}
                      tabIndex={-1}
                      aria-hidden="true"
                      {...(external ? { target: "_blank", rel: "noopener" } : {})}
                      className="mt-3 block self-start overflow-hidden border border-line transition-colors duration-300 group-focus-within:border-accent group-hover:border-accent md:col-start-2 md:row-span-2 md:row-start-1 md:mt-0 lg:mt-3"
                    >
                      <div className="transition-transform duration-700 ease-[var(--ease-out-expo)] motion-safe:group-hover:scale-[1.03]">
                        <Cover spec={project.cover} label={project.name} scrub />
                      </div>
                    </Link>
                    <ul className="mt-3 flex flex-wrap gap-1.5 md:col-start-1">
                      {project.stack.map((item) => (
                        <li
                          key={item}
                          className="label border border-line px-1.5 py-0.5 text-fg-muted"
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
                  </article>
                </li>
              );
            })}
          </ul>
          {repos.length > 0 ? (
            <div className="page-grid mt-10">
              <Link
                href={localePath(locale, "repos")}
                className={`${more} col-span-4 justify-self-start lg:col-span-9 lg:col-start-4`}
              >
                {home.work.all} →
              </Link>
            </div>
          ) : null}
        </div>
      </section>

      <section aria-labelledby="articles" className="pb-28 lg:pb-40">
        <SectionHead
          id="articles"
          index="02 / 04"
          label={home.articles.label}
          tags={home.articles.tags}
        />
        <ul className="page-grid">
          {published.map((article) => (
            <li key={article.slug} className="col-span-4 lg:col-span-9 lg:col-start-4" data-reveal>
              <Link
                href={localePath(locale, `articles/${article.slug}`)}
                data-cursor={home.articles.read}
                className="group grid gap-6 border-line border-y py-6 md:grid-cols-[1fr_16rem]"
              >
                <div>
                  <p className="label mb-3 flex gap-3 text-fg-subtle">
                    <span>{formatMonth(article.date, locale)}</span>
                    <span>
                      {readingMinutes(article.body[locale])} {doc.minRead}
                    </span>
                  </p>
                  <h3 className="text-2xl tracking-tight transition-colors group-hover:text-accent lg:text-4xl">
                    {article.title[locale]}
                  </h3>
                  <p className="mt-3 max-w-2xl text-base text-fg-muted leading-relaxed lg:text-sm">
                    {article.summary[locale]}
                  </p>
                </div>
                <div className="self-start overflow-hidden border border-line">
                  <Cover spec={article.cover} label={article.title[locale]} />
                </div>
              </Link>
            </li>
          ))}
        </ul>
        <div className="page-grid">
          <Link
            href={localePath(locale, "articles")}
            className={`${more} col-span-4 justify-self-start lg:col-span-9 lg:col-start-4`}
          >
            {home.articles.all} →
          </Link>
        </div>
      </section>

      <section aria-labelledby="talks" className="pb-28 lg:pb-40">
        <SectionHead id="talks" index="03 / 04" label={home.talks.label} tags={home.talks.tags} />
        <ul className="border-line border-b">
          {latestTalks.map((talk) => (
            <TalkRow key={talk.slug} talk={talk} locale={locale} />
          ))}
        </ul>
        <div className="page-grid">
          <Link
            href={localePath(locale, "talks")}
            className={`${more} col-span-4 justify-self-start lg:col-span-9 lg:col-start-4`}
          >
            {home.talks.all} →
          </Link>
        </div>
      </section>

      <section aria-labelledby="experience" className="pb-28 lg:pb-40">
        <SectionHead
          id="experience"
          index="04 / 04"
          label={home.experience.label}
          tags={home.experience.tags}
        />
        <div className="page-grid">
          <div className="col-span-4 lg:col-span-9 lg:col-start-4">
            <ExperienceSummary locale={locale} />
            <Link href={localePath(locale, "about")} className={more}>
              {home.experience.more} →
            </Link>
          </div>
        </div>
      </section>

      <div className="page-grid py-20 lg:py-28">
        <blockquote className="col-span-4 lg:col-span-8 lg:col-start-4">
          <p
            className="font-light text-2xl italic leading-tight tracking-tight lg:text-4xl"
            data-split
          >
            “{home.tagline}”
          </p>
        </blockquote>
      </div>
    </>
  );
}
