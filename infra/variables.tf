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
  description = "owner/name allowed to assume the deploy role."
  type        = string
  default     = "vzsoares/me"
}

variable "github_deploy_branch" {
  type    = string
  default = "main"
}

variable "github_oidc_provider_arn" {
  description = "Existing token.actions.githubusercontent.com provider; leave empty to create one (one per account)."
  type        = string
  default     = ""
}
