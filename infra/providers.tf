provider "aws" {
  region              = var.aws_region
  allowed_account_ids = [var.aws_account_id]

  default_tags {
    tags = {
      Project   = "me-zenhalab"
      ManagedBy = "opentofu"
      Repo      = var.github_repository
    }
  }
}

# Reads CLOUDFLARE_API_TOKEN from the environment; the token needs Zone:DNS:Edit on the zone.
provider "cloudflare" {}
