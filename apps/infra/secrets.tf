# Cloudflare allows one store per account.
resource "cloudflare_secrets_store" "main" {
  account_id = var.account_id
  name       = "expense-secrets"

  lifecycle {
    prevent_destroy = true
  }
}

# To add a secret, add its name here, then set its value in the Cloudflare dashboard.
resource "cloudflare_secrets_store_secret" "main" {
  for_each = toset([
    "BETTER_AUTH_SECRET",
    "GOOGLE_CLIENT_ID",
    "GOOGLE_CLIENT_SECRET",
  ])

  account_id = var.account_id
  store_id   = cloudflare_secrets_store.main.id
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
  value = cloudflare_secrets_store.main.id
}
