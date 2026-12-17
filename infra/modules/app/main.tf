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

  lifecycle {
    prevent_destroy = true
  }
}

# Wrangler finds each bucket by name, see the app's wrangler.jsonc.
resource "cloudflare_r2_bucket" "main" {
  for_each = var.buckets

  account_id = var.account_id
  name       = each.key
  location   = each.value.location

  lifecycle {
    prevent_destroy = true
  }
}

# Lets the app's pages upload straight to a bucket, with a signed address from the API.
resource "cloudflare_r2_bucket_cors" "main" {
  for_each = { for name, bucket in var.buckets : name => bucket if length(bucket.upload_origins) > 0 }

  account_id  = var.account_id
  bucket_name = cloudflare_r2_bucket.main[each.key].name

  rules = [{
    id = "browser-upload"
    allowed = {
      methods = ["PUT"]
      origins = each.value.upload_origins
      headers = ["content-type"]
    }
    max_age_seconds = 3600
  }]
}

# Wrangler finds each queue by name and sets up its consumer, see the app's wrangler.jsonc.
resource "cloudflare_queue" "main" {
  for_each = var.queues

  account_id = var.account_id
  queue_name = each.key
}

# Wrangler needs each namespace's id, which Terraform outputs, see the app's wrangler.jsonc.
resource "cloudflare_workers_kv_namespace" "main" {
  for_each = var.kv_namespaces

  account_id = var.account_id
  title      = each.key
}
