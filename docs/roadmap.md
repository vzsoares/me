# Roadmap

Not built in the first pass. Nothing launches half-done: the site goes live in one release.

## Deploy follow-ups

The stack and pipeline are built (`infra/`, `.github/workflows/deploy.yml`); applying them is
manual (see `infra/README.md`). Next:

- A project page about the site's own pipeline (dogfooding).
- CloudFront access logs or real-user metrics, if traffic justifies the cost.
- Move the GitHub OIDC provider into `vzsoares/infra` once that repo is on OpenTofu.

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
