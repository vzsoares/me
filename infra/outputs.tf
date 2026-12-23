output "site_url" {
  value = "https://${var.domain_name}/"
}

output "github_variables" {
  description = "Repository settings for Actions: AWS_DEPLOY_ROLE_ARN as a secret (logs print variables, and it holds the account ID), the rest as variables."
  value = {
    AWS_DEPLOY_ROLE_ARN = aws_iam_role.deploy.arn
    AWS_REGION          = var.aws_region
    SITE_BUCKET         = aws_s3_bucket.site.bucket
    CLOUDFRONT_ID       = aws_cloudfront_distribution.site.id
  }
}
