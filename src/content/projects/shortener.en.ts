import type { DocBody } from "../types";

export const shortenerEn: DocBody = {
  title: "Shortener",
  lead: "A URL shortener built to fit the AWS free tier: two Go Lambdas behind API Gateway, a DynamoDB table that expires its own rows, and a static front on S3 and CloudFront, all provisioned with Terraform and deployed by GitHub Actions.",
  facts: [
    { label: "Year", value: "2024 → 2025" },
    { label: "Role", value: "Design, code, infra" },
    { label: "Status", value: "Retired, v1.4.1" },
    { label: "Run cost", value: "~$0.20 / month while live" },
  ],
  sections: [
    {
      id: "overview",
      title: "Overview",
      blocks: [
        {
          kind: "p",
          text: "I built Shortener to answer one question: how much production can you get for zero dollars? A short link has to resolve fast, from anywhere, forever, without a server to patch. That shape fits serverless almost perfectly, so the project became an exercise in using managed services well rather than writing a lot of code.",
        },
        {
          kind: "p",
          text: "It is split into a reusable **engine** (a small key-value service guarded by an API key) and a **public-api** that acts as the backend for the web front. Any internal tool can create links through the engine; the public site only ever talks to its own BFF.",
        },
        { kind: "h3", text: "Highlights" },
        {
          kind: "list",
          items: [
            "**Pay per request, end to end.** Lambda, HTTP API, on-demand DynamoDB and CloudFront: no idle cost, nothing to scale by hand.",
            "**Rows expire on their own.** Public links carry a 30-day `Ttl`; DynamoDB TTL deletes them for free, with no cron job.",
            "**One domain, two origins.** CloudFront serves the front from S3 and routes `p-*` paths to the API, so short links stay short.",
            "**Same binary locally and in Lambda.** Handlers are plain `net/http`; an adapter turns API Gateway events into requests.",
            "**Reproducible.** Every resource is Terraform, split into dev and prod environments, deployed by GitHub Actions on push.",
          ],
        },
      ],
    },
    {
      id: "architecture",
      title: "Architecture",
      blocks: [
        {
          kind: "diagram",
          id: "shortener-architecture",
          caption: "Request paths through the edge, the API and the data layer.",
        },
        {
          kind: "p",
          text: "CloudFront is the only public entry point. Its default behavior serves the static front from S3 with the managed `CachingOptimized` policy. An ordered behavior for `p-*` forwards to the HTTP API with an origin path of `/shortener/v1/public-api/url`, so a short link like `/p-a1B2c` lands on the redirect handler without a second domain.",
        },
        {
          kind: "p",
          text: "Both Lambdas share one HTTP API. Its default `execute-api` endpoint is disabled, so the only ways in are the custom domain mapping and CloudFront.",
        },
      ],
    },
    {
      id: "request-flow",
      title: "Request flow",
      blocks: [
        { kind: "diagram", id: "shortener-redirect", caption: "Resolving a short link." },
        {
          kind: "p",
          text: "Redirects answer with `307` and `Cache-Control: no-store`. CloudFront honors it, so an expired or deleted link stops working at once instead of living on in an edge cache for an hour.",
        },
        {
          kind: "p",
          text: "Creating a link runs the other way: the BFF generates a 5-character key from a 75-character URI-safe alphabet (about 2.4 billion combinations), asks the engine whether it exists, and retries up to three times with one more character each time before writing.",
        },
      ],
    },
    {
      id: "code-structure",
      title: "Code structure",
      blocks: [
        {
          kind: "p",
          text: "An Nx monorepo with a Go workspace. Each app owns its Terraform next to its code; shared infrastructure lives under `infra/`.",
        },
        {
          kind: "code",
          lang: "text",
          file: "shortener/",
          code: `apps/
  engine/        core URL service (Go)
    domain/      validation rules
    store/       DynamoDB store
    handlers/    net/http handlers + API-key middleware
    infra/       its Lambda, as a Terraform module
  public-api/    BFF for the web front (Go)
  front/         Go html/template pages + Tailwind, built to static HTML
libs/utils/      SSM cache, errors, HTTP helpers
infra/
  modules/lambda/            reusable Lambda + S3 artifact + permission
  services/                  urls-table, gateway, cloudfront, front-bucket, iam
  environments/{dev,prod}/   one root module per stage
.github/workflows/deploy.yaml`,
        },
      ],
    },
    {
      id: "data-model",
      title: "Data model",
      blocks: [
        {
          kind: "p",
          text: "One table, one access pattern: get by key. On-demand billing because traffic is spiky and tiny; TTL because public links are disposable; `prevent_destroy` because losing the table means breaking every link ever shared.",
        },
        {
          kind: "resource",
          n: 1,
          title: "URLs table",
          file: "infra/services/urls-table/main.tf",
          lang: "hcl",
          code: `resource "aws_dynamodb_table" "urls-table" {
  name         = var.dynamodb_table_name
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "Rash"

  attribute {
    name = "Rash"
    type = "S"
  }

  ttl {
    attribute_name = "Ttl"
    enabled        = true
  }

  lifecycle {
    prevent_destroy = true
  }
}`,
          why: [
            "`PAY_PER_REQUEST`: no capacity planning, and an idle month costs nothing but storage.",
            "TTL deletes expired rows in the background without consuming write capacity.",
            "`prevent_destroy` makes a careless `terraform destroy` fail instead of erasing data.",
          ],
        },
        {
          kind: "resource",
          n: 2,
          title: "Upsert with a version counter",
          file: "apps/engine/store/url.go",
          lang: "go",
          code: `update := expression.Set(expression.Name("Destination"), expression.Value(url.Destination))
update.Add(expression.Name("Version"), expression.Value(1))
update.Set(expression.Name("CreatedAt"),
  expression.IfNotExists(expression.Name("CreatedAt"), expression.Value(url.CreatedAt)),
)
update.Set(expression.Name("UpdatedAt"), expression.Value(url.UpdatedAt))
update.Set(expression.Name("Ttl"), expression.Value(url.Ttl))`,
          why: [
            "One `UpdateItem` both creates and updates, so there is no read-modify-write round trip.",
            "`if_not_exists` keeps the original `CreatedAt`; `ADD` bumps `Version` atomically on the server.",
          ],
        },
      ],
    },
    {
      id: "compute",
      title: "Compute",
      blocks: [
        {
          kind: "p",
          text: "Both functions are Go binaries on the `provided.al2` runtime with 128 MB of memory. Go starts fast and stays small, which matters when every invocation is billed by the millisecond and cold starts are user-facing.",
        },
        {
          kind: "resource",
          n: 3,
          title: "Reusable Lambda module",
          file: "infra/modules/lambda/lambda.tf",
          lang: "hcl",
          code: `resource "aws_lambda_function" "lambda" {
  function_name = local.function_name
  role          = var.lambda_iam_arn
  handler       = "bootstrap"

  source_code_hash  = filebase64sha256(local.full_file_path)
  s3_bucket         = local.s3_bucket
  s3_key            = local.s3_key
  s3_object_version = aws_s3_object.lambda_package.version_id

  runtime     = "provided.al2"
  memory_size = "128"
  timeout     = 30
  publish     = true
}`,
          why: [
            "Artifacts go to a versioned S3 bucket, so every deploy is traceable to an object version.",
            "`source_code_hash` makes Terraform redeploy only when the binary actually changed.",
            "The module also creates the API Gateway permission, so adding a function is one module block.",
          ],
        },
        {
          kind: "p",
          text: "Handlers are written against the standard library router. In Lambda, `aws-lambda-go-api-proxy` adapts the API Gateway event into an `http.Request`; locally the same mux runs as a normal server against DynamoDB Local in Docker, which is what the integration tests hit.",
        },
      ],
    },
    {
      id: "security",
      title: "Security",
      blocks: [
        {
          kind: "list",
          items: [
            "**The engine is private by convention and by key.** Every route sits behind an `X-Api-Key` middleware; the key lives in SSM Parameter Store under `/<stage>/API_KEY_A4` and is cached per container after the first read.",
            "**One IAM role per stage**, with DynamoDB access limited to the URLs table ARN.",
            "**TLS everywhere:** ACM certificate, `redirect-to-https` on every behavior, `TLSv1.2_2021` minimum.",
            "**No direct API endpoint:** `disable_execute_api_endpoint = true` forces traffic through the custom domain.",
          ],
        },
        {
          kind: "callout",
          label: "What I'd tighten next",
          text: "Narrow the table policy from `dynamodb:*` to `GetItem`, `UpdateItem` and `DeleteItem`; scope SSM reads to the stage path instead of the managed read-only policy; and swap the long-lived GitHub Actions keys for an OIDC role.",
        },
      ],
    },
    {
      id: "ci-cd",
      title: "CI/CD",
      blocks: [
        {
          kind: "p",
          text: "A push to the `prod` branch runs one GitHub Actions job inside a prebuilt CI runner image. Nx computes what changed since the previous tag, builds only those projects, publishes the front, and then `make deploy` runs `terraform init` and `apply` for the stage.",
        },
        {
          kind: "code",
          lang: "yaml",
          file: ".github/workflows/deploy.yaml",
          code: `on:
  push:
    branches: ["prod"]
  workflow_dispatch:

jobs:
  deploy:
    runs-on: ubuntu-latest
    container: public.ecr.aws/<registry>/zenhalab-ci-runner-prod:1
    environment: \${{ github.ref_name == 'prod' && 'prod' || 'dev' }}
    steps:
      - uses: actions/checkout@v4
      - name: Deploy
        run: |
          LAST_TAG=$(git rev-list --tags --max-count=1 --skip=1)
          export NX_BASE="\${LAST_TAG:=origin/prod}"
          yarn install --frozen-lockfile --ignore-scripts
          yarn run -- nx run shortener:deploy --configuration=\${{ vars.STAGE }}`,
        },
        {
          kind: "p",
          text: "Commits follow Conventional Commits (enforced by commitlint and Husky), and releases generate the changelog, so every deploy maps to a tagged version.",
        },
      ],
    },
    {
      id: "cost",
      title: "Cost analysis",
      blocks: [
        {
          kind: "p",
          text: "A worked example at **100,000 redirects and 1,000 new links a month**, at us-east-1 on-demand list prices and with no free tier applied. A redirect costs two API Gateway requests and two Lambda invocations (BFF, then engine) plus one eventually consistent read. Lambda time assumes an average of 50 ms at 128 MB.",
        },
        {
          kind: "table",
          head: ["Service", "Usage / month", "Unit price", "Cost"],
          rows: [
            ["API Gateway (HTTP API)", "~203k requests", "$1.00 / million", "$0.20"],
            ["Lambda requests", "~203k invocations", "$0.20 / million", "$0.04"],
            ["Lambda compute", "~1,270 GB-s", "$0.0000166667 / GB-s", "$0.02"],
            ["DynamoDB reads", "~51k RRU", "$0.125 / million RRU", "< $0.01"],
            ["DynamoDB writes", "1k WRU", "$0.625 / million WRU", "< $0.01"],
            ["CloudFront", "~100k HTTPS requests", "$0.01 / 10k", "$0.10"],
            ["SSM standard parameters", "cached per container", "free", "$0.00"],
            ["**Total, no free tier**", "", "", "**≈ $0.37**"],
          ],
          caption:
            "Prices from the public AWS pricing pages for us-east-1. Storage is a few MB and rounds to zero.",
        },
        {
          kind: "p",
          text: "With the always-free tiers (1M Lambda requests, 25 GB of DynamoDB storage, 10M CloudFront requests and 1 TB out), the real bill is the API Gateway line once its 12-month free tier ends: about **$0.20 a month** while it ran. The ACM certificate is free; the Route 53 zone is shared with the rest of zenhalab.com.",
        },
        {
          kind: "callout",
          label: "The trade-off I'd revisit",
          text: "The BFF calls the engine over HTTPS through the same API Gateway, which doubles requests and invocations per redirect. It keeps the engine a clean, reusable service. At this scale the cost is cents; past a few million redirects a month I'd invoke the engine directly or share the store as a library, and add `attribute_not_exists(Rash)` to make the collision check atomic.",
        },
      ],
    },
  ],
};
