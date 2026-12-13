module "folio" {
  source = "./modules/app"

  account_id = var.account_id
  workers    = ["folio-api", "folio-web"]
  databases  = { "folio-db" = "apac" }
}
