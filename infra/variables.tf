variable "aws_account_id" {
  description = "Account the stack may touch; any other credentials fail before planning."
  type        = string
}

variable "aws_region" {
  description = "CloudFront requires its ACM certificate in us-east-1, so the whole stack lives there."
  type        = string
  default     = "us-east-1"
}

variable "domain_name" {
  type    = string
  default = "me.zenhalab.com"
}

variable "cloudflare_zone_name" {
  type    = string
  default = "zenhalab.com"
}

variable "bucket_name" {
  type    = string
  default = "me-zenhalab-com-site"
}

variable "github_repository" {
  description = "owner/name, used in the Repo tag."
  type        = string
  default     = "vzsoares/me"
}

# GitHub puts the owner and repo ids in the OIDC sub for this repo. Read the prefix with:
# gh api repos/vzsoares/me/actions/oidc/customization/sub
variable "github_oidc_repository" {
  description = "Repository part of the OIDC sub allowed to assume the deploy role (owner@id/name@id)."
  type        = string
  default     = "vzsoares@86134825/me@1464346866"
}

variable "github_deploy_branch" {
  type    = string
  default = "prod"
}
