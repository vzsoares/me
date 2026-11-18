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
tofu -chdir=infra init \
  -backend-config=backend.hcl
tofu -chdir=infra plan -out=tfplan
tofu -chdir=infra apply tfplan
tofu -chdir=infra output github_variables
```

The certificate waits for DNS validation, so the first apply takes a few minutes.

## Wire up GitHub

Branches are `dev` and `prod`. Only `prod` deploys; the IAM trust accepts only that branch.
No GitHub environment is used (the OIDC `sub` must stay `ref:refs/heads/prod`).

Now (CI only, no deploy, no AWS access):

1. Create the repo: `gh repo create vzsoares/me --private --source . --remote origin`.
2. Push `dev`: `git push -u origin dev`. CI runs check + infra validate.

At launch, after the apply above:

1. Settings → Secrets and variables → Actions → Variables (repository level): add the
   four values from `github_variables`.
2. Push `prod`. The run goes check → infra validate → deploy.
3. Make the repo public: `gh repo edit vzsoares/me --visibility public`.
