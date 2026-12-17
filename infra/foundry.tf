# The page at foundry.aayushsinha.me that introduces this repository and its apps. Only files: no
# database, no secrets. Wrangler serves them and sets up the address, see apps/foundry/web/wrangler.jsonc.
module "foundry" {
  source = "./modules/app"

  account_id = var.account_id
  workers    = ["foundry-web"]
}
