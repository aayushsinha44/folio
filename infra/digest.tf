module "digest" {
  source = "./modules/app"

  account_id = var.account_id
  workers    = ["digest-api"]
  databases  = { "digest-db" = "apac" }
}
