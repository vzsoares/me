# Roadmap

Not built in the first pass. Nothing launches half-done: the site goes live in one release.

## Deploy: S3 + CloudFront via GitHub Actions

- The site's own Terraform in `infra/`: private S3 bucket with Origin Access Control, CloudFront
  with an ACM certificate for `me.zenhalab.com`, a CloudFront Function for the `/` → `/en/`
  redirect and `index.html` rewrites, security response headers, and the Route 53 record.
- GitHub Actions with an **OIDC role** (no long-lived keys), scoped to the bucket and the
  distribution.
- Cache-safe three-pass sync: `_next/static/` first with `max-age=31536000, immutable`, then
  everything else with `max-age=0, must-revalidate` and `--delete`, then prune old static assets.
  Finish with a CloudFront invalidation of HTML paths.
- Upload `public/resume/*.pdf` with `Content-Type: application/pdf` and
  `Content-Disposition: inline`, so the resume opens in the visitor's browser tab instead of
  downloading.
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
