# Aayush's own site, at aayushsinha.me. Only files: no database, no secrets. Wrangler
# serves them and sets up the address, see apps/personal/web/wrangler.jsonc.
module "personal" {
  source = "./modules/app"

  account_id = var.account_id
  workers    = ["personal-web"]
}
