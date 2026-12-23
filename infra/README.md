# infra

OpenTofu for me.zenhalab.com: private S3 bucket → CloudFront (OAC, ACM, security headers, a
viewer-request function for clean URLs) → a DNS-only CNAME in Cloudflare. GitHub Actions deploys
with a short-lived OIDC role scoped to this bucket and distribution; no AWS keys live in GitHub.

| File | What |
| --- | --- |
| `storage.tf` | Private, versioned bucket; old versions expire after 30 days; only CloudFront can read |
| `cdn.tf` | Distribution, origin access control, response headers, 404 mapping |
| `functions/viewer-request.js` | `/` → `/en/` (302), `/x/` → `/x/index.html`, `/x` → `/x/` (301) |
| `certificate.tf` | ACM certificate in us-east-1, validated through Cloudflare DNS |
| `dns.tf` | `me.zenhalab.com` CNAME, grey cloud |
| `github.tf` | The deploy role, trusting labinfra's GitHub OIDC provider |

Prerequisite: [labinfra](https://github.com/vzsoares/labinfra) applied (`bootstrap/` for the state
bucket, `account/` for the GitHub OIDC provider). State lives at `me/site.tfstate` in that bucket.

## First apply

Run from the repo root. `mise install` provides the pinned OpenTofu.

```sh
mise install
cp infra/backend.hcl.example infra/backend.hcl
cp infra/terraform.tfvars.example infra/terraform.tfvars
```

Fill both files, then create a Cloudflare API token with **Zone → DNS → Edit** on `zenhalab.com`
and export it without echoing it:

```sh
read -rs "CLOUDFLARE_API_TOKEN?Cloudflare token: "
export CLOUDFLARE_API_TOKEN
echo "${#CLOUDFLARE_API_TOKEN} chars"
```

```sh
export AWS_PROFILE=default
aws sts get-caller-identity \
  --query Account --output text
```

Then:

```sh
tofu -chdir=infra init -reconfigure \
  -backend-config=backend.hcl
tofu -chdir=infra plan -out=tfplan
tofu -chdir=infra apply tfplan
tofu -chdir=infra output github_variables
```

The certificate waits for DNS validation, so the first apply takes a few minutes.

## Wire up GitHub

Branches are `dev` and `prod`. Only `prod` deploys; the IAM trust accepts only that branch.
No GitHub environment is used (the OIDC `sub` must stay `ref:refs/heads/prod`).

Repo and `dev` are already on GitHub; CI (check + infra validate) runs on `dev` and on pull
requests. Nothing deploys from `dev`.

## Launch checklist

Order matters. Deploy only after the articles, talks, repos and home-review work has landed on
`dev` (tasks E1 to E5). Steps marked **you** need your accounts or secrets.

Before the apply:

1. **you**: log in to AWS (`aws sso login --profile zenhalab-prod`) and export `AWS_PROFILE`.
2. **you**: in Cloudflare DNS for `zenhalab.com`, look for an explicit `me` record. `me.zenhalab.com`
   answers today (503, proxied). A wildcard is fine; an explicit record must be deleted or
   imported (`tofu import`), or the apply fails on the CNAME.
3. **you**: labinfra applied. Check with `tofu state list` in its `bootstrap/` and `account/`
   (state bucket and GitHub OIDC provider); apply them only if missing.
4. Local pre-flight, no credentials: `bun run check`,
   `tofu -chdir=infra fmt -check -recursive`, and
   `tofu -chdir=infra init -backend=false && tofu -chdir=infra validate`.
5. `dev` CI is green on the commit you will promote.

Apply (see First apply above), then:

1. **you**: paste `tofu -chdir=infra output github_variables`. After you approve, an agent
   sets `AWS_DEPLOY_ROLE_ARN` with `gh secret set` and the other three with `gh variable set`.
2. In `prod` (created locally on the first launch), `git merge --ff-only dev`, so the sha is the
   one CI already checked. Never fast-forward a worker branch into `prod`.
3. The `prod` push is its own `--prod push` approval, filed for that exact sha. Only then push
   `prod`; the run goes check → infra validate → deploy. Watch it with `gh run watch`.
4. Verify:

```sh
curl -sI https://me.zenhalab.com/ | head -5
curl -sI https://me.zenhalab.com/en/ | head -1
curl -sI https://me.zenhalab.com/en | head -3
for f in vinicius-zenha-resume-en vinicius-zenha-curriculo-pt; do
  curl -sI "https://me.zenhalab.com/resume/$f.pdf" \
    | grep -iE '^(HTTP|content-type)'
done
```

   `/` answers 302 to `/en/`; `/en/` answers 200; `/en` answers 301 to `/en/`. Both resume
   PDFs answer 200 with `content-type: application/pdf`.
5. **you**: open the site on desktop and phone: `/` → `/en/`, the PT switch, a project page,
   articles, talks, repos, both resume PDFs.
6. After approval, make the repo public: `gh repo edit vzsoares/me --visibility public`.
