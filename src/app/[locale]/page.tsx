import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Cover } from "@/components/cover";
import { ExperienceSummary } from "@/components/experience-summary";
import { ResumeLinks } from "@/components/resume-links";
import { SectionHead } from "@/components/section-head";
import { WolfHead } from "@/components/wolf/wolf-head";
import { articles, readingMinutes } from "@/content/articles";
import { projects } from "@/content/projects";
import { formatMonth, localePath } from "@/content/site";
import { isLocale } from "@/i18n/config";
import { t } from "@/i18n/messages";
import { pageMetadata } from "@/lib/seo";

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

export default async function Home({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const home = t(locale, "home");
  const doc = t(locale, "doc");

  return (
    <>
      <section
        aria-labelledby="hero-name"
        className="frame mx-2 flex min-h-[calc(100svh-3rem)] flex-col justify-between pt-6 pb-8 lg:mx-3"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[2%] right-0 hidden aspect-square w-[min(40vw,660px)] [mask-image:radial-gradient(closest-side,black_72%,transparent)] xl:block"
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
          <dl className="col-span-4 grid grid-cols-3 gap-3 lg:col-span-3 lg:grid-cols-1 lg:gap-4">
            {home.hero.stats.map((stat, index) => (
              <div key={stat.value} data-hero={String(index + 2)}>
                <dt className="sr-only">{stat.label}</dt>
                <dd>
                  <span className="block font-pixel text-2xl text-accent leading-none lg:text-3xl">
                    {stat.value}
                  </span>
                  <span className="label mt-1 block text-fg-muted">{stat.label}</span>
                </dd>
              </div>
            ))}
          </dl>
          <div className="col-span-4 lg:col-span-5 lg:col-start-4" data-hero="3">
            <p className="max-w-xl text-fg-muted leading-relaxed">{home.hero.bio}</p>
            <div className="mt-6">
              <ResumeLinks locale={locale} />
            </div>
          </div>
          <a
            href="#tagline"
            className="label col-span-4 flex items-center gap-3 self-end text-fg-muted hover:text-fg lg:col-span-2 lg:col-start-11 lg:justify-end"
            data-hero="4"
          >
            <span className="relative block h-8 w-px overflow-hidden bg-line">
              <span className="absolute inset-x-0 top-0 h-1/2 animate-[scroll-cue_1.8s_ease-in-out_infinite] bg-accent motion-reduce:hidden" />
            </span>
            {home.hero.scroll}
          </a>
        </div>
      </section>

      <section id="tagline" className="page-grid py-28 lg:py-44">
        <blockquote className="col-span-4 lg:col-span-8 lg:col-start-4">
          <p
            className="font-light text-3xl italic leading-tight tracking-tight lg:text-5xl"
            data-split
          >
            “{home.tagline}”
          </p>
        </blockquote>
      </section>

      <section aria-labelledby="work" className="pb-28 lg:pb-40">
        <SectionHead id="work" index="01 / 03" label={home.work.label} tags={home.work.tags} />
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
                  <article className="group transition-transform duration-500 ease-[var(--ease-out-expo)] motion-safe:focus-within:-translate-y-2 motion-safe:hover:-translate-y-2">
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
                    <p className="mt-2 text-fg-muted text-sm leading-relaxed">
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
                    <Link
                      href={href}
                      tabIndex={-1}
                      aria-hidden="true"
                      {...(external ? { target: "_blank", rel: "noopener" } : {})}
                      className="mt-3 block overflow-hidden border border-line transition-colors duration-300 group-focus-within:border-accent group-hover:border-accent"
                    >
                      <div className="transition-transform duration-700 ease-[var(--ease-out-expo)] motion-safe:group-hover:scale-[1.03]">
                        <Cover spec={project.cover} label={project.name} scrub />
                      </div>
                    </Link>
                    <ul className="mt-3 flex flex-wrap gap-1.5">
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
        </div>
      </section>

      <section aria-labelledby="articles" className="pb-28 lg:pb-40">
        <SectionHead
          id="articles"
          index="02 / 03"
          label={home.articles.label}
          tags={home.articles.tags}
        />
        <ul className="page-grid">
          {articles.map((article) => (
            <li key={article.slug} className="col-span-4 lg:col-span-9 lg:col-start-4" data-reveal>
              <Link
                href={localePath(locale, `articles/${article.slug}`)}
                data-cursor={home.articles.read}
                className="group grid gap-6 border-line border-y py-6 lg:grid-cols-[1fr_16rem]"
              >
                <div>
                  <p className="label mb-3 flex gap-3 text-fg-subtle">
                    <span>{formatMonth(article.date, locale)}</span>
                    <span>
                      {readingMinutes(article.body[locale])} {doc.minRead}
                    </span>
                    {article.draft ? <span className="text-accent">{doc.draft}</span> : null}
                  </p>
                  <h3 className="text-2xl tracking-tight transition-colors group-hover:text-accent lg:text-4xl">
                    {article.title[locale]}
                  </h3>
                  <p className="mt-3 max-w-2xl text-fg-muted text-sm leading-relaxed">
                    {article.summary[locale]}
                  </p>
                </div>
                <div className="overflow-hidden border border-line">
                  <Cover spec={article.cover} label={article.title[locale]} />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="experience" className="pb-28 lg:pb-40">
        <SectionHead
          id="experience"
          index="03 / 03"
          label={home.experience.label}
          tags={home.experience.tags}
        />
        <div className="page-grid">
          <div className="col-span-4 lg:col-span-9 lg:col-start-4">
            <ExperienceSummary locale={locale} current={home.experience.current} />
            <Link
              href={localePath(locale, "about")}
              className="label mt-6 inline-block text-fg-muted hover:text-accent"
            >
              {home.experience.more} →
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
