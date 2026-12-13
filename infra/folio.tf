module "folio" {
  source = "./modules/app"

  account_id = var.account_id
  workers    = ["folio-api", "folio-web"]
  databases  = { "folio-db" = "apac" }
}

# Folio existed before the module. These tell Terraform that the resources it already
# tracks now live at new addresses, so it keeps them instead of creating new ones.
moved {
  from = cloudflare_worker.main["folio-api"]
  to   = module.folio.cloudflare_worker.main["folio-api"]
}

moved {
  from = cloudflare_worker.main["folio-web"]
  to   = module.folio.cloudflare_worker.main["folio-web"]
}

moved {
  from = cloudflare_d1_database.main
  to   = module.folio.cloudflare_d1_database.main["folio-db"]
}
