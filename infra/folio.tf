module "folio" {
  source = "./modules/app"

  account_id = var.account_id
  workers    = ["folio-api", "folio-web"]
  databases  = { "folio-db" = "apac" }

  # Sign-in for MCP clients, such as AI agents: their registrations, grants and tokens.
  kv_namespaces = ["folio-oauth"]
}

# Put in apps/folio/api/wrangler.jsonc, under kv_namespaces.
output "folio_kv_namespace_ids" {
  value = module.folio.kv_namespace_ids
}
