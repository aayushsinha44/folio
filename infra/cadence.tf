module "cadence" {
  source = "./modules/app"

  account_id = var.account_id
  workers    = ["cadence-api", "cadence-web"]
  databases  = { "cadence-db" = "apac" }

  # Videos waiting to be posted.
  buckets = {
    "cadence-media" = {
      location       = "apac"
      upload_origins = ["https://cadence.aayushsinha.me", "http://localhost:5174"]
    }
  }
}
