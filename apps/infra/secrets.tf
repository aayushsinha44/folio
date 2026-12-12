# Cloudflare allows one store per account and the account already has one, so look it up.
data "cloudflare_secrets_stores" "all" {
  account_id = var.account_id
}

locals {
  secrets_store_id = one(data.cloudflare_secrets_stores.all.result).id
}

# To add a secret, add its name here, then set its value in the Cloudflare dashboard.
resource "cloudflare_secrets_store_secret" "main" {
  for_each = toset([
    "BETTER_AUTH_SECRET",
    "GOOGLE_CLIENT_ID",
    "GOOGLE_CLIENT_SECRET",
  ])

  account_id = var.account_id
  store_id   = local.secrets_store_id
  name       = each.key
  scopes     = ["workers"]

  # Never put a real value here: Terraform would save it in its state.
  value = "placeholder"

  lifecycle {
    ignore_changes = [value]
  }
}

# Goes in the secrets_store_secrets bindings in apps/api/wrangler.jsonc.
output "secrets_store_id" {
  value = local.secrets_store_id
}
