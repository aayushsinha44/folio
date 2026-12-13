# What one app needs in Cloudflare.

terraform {
  required_providers {
    cloudflare = {
      source = "cloudflare/cloudflare"
    }
  }
}

# Terraform creates the Workers. Wrangler deploys their code and settings,
# and matches them by name, see "name" in each wrangler.jsonc.
resource "cloudflare_worker" "main" {
  for_each = var.workers

  account_id = var.account_id
  name       = each.key

  # Wrangler manages the ignored settings. Without this, each apply would reset them to
  # the provider's defaults, which turns off the public address and logs.
  lifecycle {
    prevent_destroy = true
    ignore_changes  = [logpush, observability, previews_base_config, subdomain, tags, tail_consumers]
  }
}

# Wrangler finds each database by name, see the app's wrangler.jsonc.
resource "cloudflare_d1_database" "main" {
  for_each = var.databases

  account_id            = var.account_id
  name                  = each.key
  primary_location_hint = each.value

  read_replication = {
    mode = "disabled"
  }

  # The hint only counts when a database is created, and Cloudflare does not report it back.
  # Without ignoring it, an imported database would be replaced.
  lifecycle {
    prevent_destroy = true
    ignore_changes  = [primary_location_hint]
  }
}
