import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Blocks } from "@/components/blocks";
import { DocIndex } from "@/components/doc-index";
import { documentedProjects, getProject } from "@/content/projects";
import { localePath } from "@/content/site";
import { isLocale, locales } from "@/i18n/config";
import { t } from "@/i18n/messages";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ locale: string; slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((locale) =>
    documentedProjects.map((project) => ({ locale, slug: project.slug })),
  );
}

async function load(params: Props["params"]) {
  const { locale, slug } = await params;
  const project = getProject(slug);
  if (!isLocale(locale) || !project?.doc) return null;
  return { locale, project, doc: project.doc[locale] };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await load(params);
  if (!data) return {};
  return pageMetadata({
    locale: data.locale,
    path: `projects/${data.project.slug}`,
    title: data.doc.title,
    description: data.project.summary[data.locale],
    image: `projects-${data.project.slug}`,
  });
}

export default async function ProjectPage({ params }: Props) {
  const data = await load(params);
  if (!data) notFound();
  const { locale, project, doc } = data;
  const ui = t(locale, "doc");
  const common = t(locale, "common");

  return (
    <div className="page-grid gap-y-8 pt-8 pb-28 lg:pt-10">
      <aside className="col-span-4 lg:col-span-3">
        <DocIndex
          title={ui.index}
          items={doc.sections.map(({ id, title }) => ({ id, title }))}
          back={{ href: `${localePath(locale)}#work`, label: common.nav.work }}
        />
      </aside>

      <article className="prose-doc col-span-4 min-w-0 lg:col-span-8 lg:col-start-5">
        <header className="mb-14">
          <p className="label mb-4 text-fg-subtle" data-hero="0">
            [ {common.nav.work} / {project.slug} ]
          </p>
          <h1 className="section-title" data-hero data-hero-split>
            {doc.title}
          </h1>
          <p className="mt-6 text-fg-muted text-lg leading-relaxed" data-hero="1">
            {doc.lead}
          </p>
          <dl
            className="mt-8 grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-4"
            data-hero="2"
          >
            {doc.facts.map((fact) => (
              <div key={fact.label} className="bg-ink p-3">
                <dt className="label text-fg-subtle">{fact.label}</dt>
                <dd className="mt-1 text-sm">{fact.value}</dd>
              </div>
            ))}
          </dl>
          <div className="label mt-4 flex flex-wrap gap-x-6 gap-y-2" data-hero="3">
            <a
              href={project.repo}
              target="_blank"
              rel="noopener"
              className="link-wipe text-fg-muted hover:text-fg"
            >
              {ui.repo} ↗
            </a>
            {project.live ? (
              <a
                href={project.live}
                target="_blank"
                rel="noopener"
                className="link-wipe text-fg-muted hover:text-fg"
              >
                {ui.live} ↗
              </a>
            ) : null}
          </div>
          <ul className="mt-6 flex flex-wrap gap-1.5" aria-label={ui.stack}>
            {project.stack.map((item) => (
              <li key={item} className="label border border-line px-1.5 py-0.5 text-fg-muted">
                {item}
              </li>
            ))}
          </ul>
        </header>

        {doc.sections.map((section, index) => (
          <section
            key={section.id}
            aria-labelledby={section.id}
            className="border-line border-t pt-10 pb-12"
          >
            <p className="label mb-2 text-fg-subtle tabular-nums">
              {String(index + 1).padStart(2, "0")}
            </p>
            <h2 id={section.id} className="mb-6 text-3xl tracking-tight lg:text-4xl" data-split>
              {section.title}
            </h2>
            <Blocks blocks={section.blocks} locale={locale} />
          </section>
        ))}
      </article>
    </div>
  );
}
