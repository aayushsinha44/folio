# Protection for every hostname on the zone, applied at Cloudflare's edge before a
# request reaches a Worker. It covers a new app without any change here.
# Terraform owns each of these phases for the whole zone: keep every rule in them
# here. Workers need workers_dev and preview_urls off, as those addresses skip the zone.

locals {
  zone_name = "aayushsinha.me"
  path      = "lower(http.request.uri.path)"
}

data "cloudflare_zone" "main" {
  filter = {
    name = local.zone_name
  }
}

# The Free plan allows one rule. It counts the requests from each IP address, to
# all hostnames together, in each Cloudflare location. One Folio page load is
# about 80 requests, and a mobile network puts many people behind one address,
# so do not set it much lower.
resource "cloudflare_ruleset" "rate_limit" {
  zone_id = data.cloudflare_zone.main.zone_id
  name    = "zone-rate-limit"
  kind    = "zone"
  phase   = "http_ratelimit"

  rules = [{
    ref         = "all_requests"
    description = "Stop bursts from one address"
    expression  = "starts_with(http.request.uri.path, \"/\")"
    action      = "block"
    ratelimit = {
      characteristics     = ["cf.colo.id", "ip.src"]
      period              = 10
      requests_per_period = 300
      mitigation_timeout  = 10
    }
  }]
}

# Turns away scanners looking for software that no app here runs.
resource "cloudflare_ruleset" "firewall" {
  zone_id = data.cloudflare_zone.main.zone_id
  name    = "zone-firewall"
  kind    = "zone"
  phase   = "http_request_firewall_custom"

  rules = [{
    ref         = "scanners"
    description = "Block scanner paths"
    expression = join(" or ", [
      "ends_with(${local.path}, \".php\")",
      "starts_with(${local.path}, \"/wp-\")",
      "${local.path} contains \"/.env\"",
      "${local.path} contains \"/.git\"",
    ])
    action = "block"
  }]
}

resource "cloudflare_ruleset" "https_redirect" {
  zone_id = data.cloudflare_zone.main.zone_id
  name    = "zone-https-redirect"
  kind    = "zone"
  phase   = "http_request_dynamic_redirect"

  rules = [{
    ref         = "https"
    description = "Send plain HTTP to HTTPS"
    expression  = "not ssl"
    action      = "redirect"
    action_parameters = {
      from_value = {
        status_code           = 301
        preserve_query_string = true
        target_url = {
          expression = "concat(\"https://\", http.host, http.request.uri.path)"
        }
      }
    }
  }]
}

resource "cloudflare_ruleset" "security_headers" {
  zone_id = data.cloudflare_zone.main.zone_id
  name    = "zone-security-headers"
  kind    = "zone"
  phase   = "http_response_headers_transform"

  rules = [{
    ref         = "security_headers"
    description = "Security headers"
    expression  = "true"
    action      = "rewrite"
    action_parameters = {
      headers = {
        for name, value in {
          "Strict-Transport-Security" = "max-age=31536000"
          "X-Content-Type-Options"    = "nosniff"
          "X-Frame-Options"           = "SAMEORIGIN"
          "Referrer-Policy"           = "strict-origin-when-cross-origin"
        } : name => { operation = "set", value = value }
      }
    }
  }]
}
