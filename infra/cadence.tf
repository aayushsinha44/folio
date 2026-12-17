module "cadence" {
  source = "./modules/app"

  account_id = var.account_id
  workers    = ["cadence-api", "cadence-web"]
  databases  = { "cadence-db" = "apac" }

  # Posts to publish now or at their time, and Instagram's checks while a video processes.
  # The second keeps messages that failed every try, to look at.
  queues = ["cadence-publish", "cadence-publish-failed"]

  # Sign-in for MCP clients, such as AI agents: their registrations, grants and tokens.
  kv_namespaces = ["cadence-oauth"]

  # Videos waiting to be posted.
  buckets = {
    "cadence-media" = {
      location       = "apac"
      upload_origins = ["https://cadence.aayushsinha.me", "http://localhost:5174"]
    }
  }
}

# Put in apps/cadence/api/wrangler.jsonc, under kv_namespaces.
output "cadence_kv_namespace_ids" {
  value = module.cadence.kv_namespace_ids
}
