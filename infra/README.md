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
| `github.tf` | GitHub OIDC provider (optional) and the deploy role |

State lives in the shared bucket from `vzsoares/infra` with S3-native locking (`use_lockfile`).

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
aws iam list-open-id-connect-providers
```

If a `token.actions.githubusercontent.com` provider is listed, put its ARN in
`github_oidc_provider_arn`. Then:

```sh
tofu -chdir=infra init \
  -backend-config=backend.hcl
tofu -chdir=infra plan -out=tfplan
tofu -chdir=infra apply tfplan
tofu -chdir=infra output github_variables
```

The certificate waits for DNS validation, so the first apply takes a few minutes.

## Wire up GitHub

1. Create the repo (`vzsoares/me`), push `main`.
2. Settings → Environments → create `production`.
3. Settings → Secrets and variables → Actions → Variables: add the four values from
   `github_variables`.
4. The next push to `main` runs check → infra validate → deploy.
