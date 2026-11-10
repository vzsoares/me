# Roadmap

Not built in the first pass. Nothing launches half-done: the site goes live in one release.

## Resume as code

- `resume/{en,pt}.json` (lang, name, title, contacts, summary, experience, skills, education,
  projects, languages) shared with the site's `src/content/experience.ts`.
- An HTML template printed to PDF with headless Chromium (Playwright is already a dev dependency).
- The build fails if either PDF is longer than one A4 page.
- Output replaces the placeholders at `public/resume/vinicius-zenha-resume-en.pdf` and
  `public/resume/vinicius-zenha-curriculo-pt.pdf`.

## Deploy: S3 + CloudFront via GitHub Actions

- The site's own Terraform in `infra/`: private S3 bucket with Origin Access Control, CloudFront
  with an ACM certificate for `me.zenhalab.com`, a CloudFront Function for `/` language
  redirects and `index.html` rewrites, security response headers, and the Route 53 record.
- GitHub Actions with an **OIDC role** (no long-lived keys), scoped to the bucket and the
  distribution.
- Cache-safe three-pass sync: `_next/static/` first with `max-age=31536000, immutable`, then
  everything else with `max-age=0, must-revalidate` and `--delete`, then prune old static assets.
  Finish with a CloudFront invalidation of HTML paths.
- PRs run `bun run check` only; `main` deploys.
- Write it up as its own project page (the site documenting its own pipeline).

## Results dashboards

- A results view per project, fed by static JSON committed with the project (no live
  credentials on the site). First candidate: Shortener usage and cost over time.
- Built with the `dataviz` palette rules; respects reduced motion.

## Content

- Two more articles from real work: many small tenants on one RDS, and eval-driven LLM work in
  production.
- Flagship reference repo and its project page (architecture, per-module resources, cost
  analysis).
- Talks section with the recorded videos.
- Project and article index pages once there are more than a handful.
