data "cloudflare_zone" "site" {
  filter = {
    name = var.cloudflare_zone_name
  }
}

# DNS only (grey cloud): CloudFront terminates TLS with the ACM certificate, and proxying through
# Cloudflare would stack a second CDN and cache in front of it.
resource "cloudflare_dns_record" "site" {
  zone_id = data.cloudflare_zone.site.zone_id
  name    = var.domain_name
  type    = "CNAME"
  content = aws_cloudfront_distribution.site.domain_name
  ttl     = 300
  proxied = false
  comment = "me.zenhalab.com site (OpenTofu, vzsoares/me)"
}
