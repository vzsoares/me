# me.zenhalab.com

Personal site of Vinicius Zenha: projects with architecture docs and cost analysis, articles, and
experience, in English and Portuguese.

Next.js App Router static export, TypeScript strict, Tailwind v4, GSAP, Biome, Bun.

```sh
bun install
bun dev                 # http://localhost:3000/en/
bun run check           # lint + typecheck + tests + static build into out/
bun run start           # serve out/ on http://localhost:4173
bun run screens         # Playwright pass at 1280/390px, EN/PT, reduced motion on/off → docs/screens/
bun run diagrams        # render src/content/diagrams/*.mmd to static SVG
bun run resume          # print the EN/PT resume PDFs into public/resume/ (fails past one A4 page)
```

## Layout

| Path | What |
| --- | --- |
| `src/app/[locale]/` | Pages: home, about, `projects/[slug]`, `articles/[slug]` |
| `src/app/og/` | Per-page Open Graph images, generated at build |
| `src/content/` | All copy and data: profile, experience, projects (doc pages as typed blocks), articles, diagrams |
| `src/i18n/messages/{en,pt}/` | UI strings per namespace (`common`, `home`, `about`, `doc`) |
| `src/components/` | UI; `page-motion.tsx` owns every entrance animation |
| `infra/` | OpenTofu: S3, CloudFront, ACM, Cloudflare DNS, GitHub OIDC deploy role; shared state and OIDC come from labinfra (see `infra/README.md`) |
| `.github/workflows/deploy.yml` | PR and `dev`: check + infra validate. `prod`: also the cache-safe deploy |
| `docs/design.md` | Visual and motion decisions |
| `docs/roadmap.md` | What is planned but not built |

## Adding content

- **Project page:** add `src/content/projects/<slug>.{en,pt}.ts` (a `DocBody`) and set `doc` on the
  project in `src/content/projects/index.ts`. Sections become the sticky index.
- **Article:** add a module to `src/content/articles/` and list it in `index.ts`. `draft: true`
  shows a Draft tag, adds `noindex` and keeps it out of the sitemap.
- **Resume:** it is built from `src/content/experience.ts` plus `src/content/resume.ts` (summary,
  projects) through `src/lib/resume-template.ts`. Run `bun run resume` after changing either; a
  test fails if the committed PDFs are stale or longer than one page.
- **Diagram:** write `src/content/diagrams/<id>.{en,pt}.mmd`, run `bun run diagrams`, and reference
  it with a `{ kind: "diagram", id }` block. A test fails if a rendered SVG is stale.
