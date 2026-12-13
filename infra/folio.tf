module "folio" {
  source = "./modules/app"

  account_id = var.account_id
  workers    = ["folio-api", "folio-web"]
  # No location hint: the database already exists, and Cloudflare does not report where the
  # hint put it. Setting one on an imported database would replace it.
  databases = { "folio-db" = null }
}

# These already exist in Cloudflare. A state that does not know them adopts them, instead of
# creating them again. They can go once the state holds all three.
import {
  to = module.folio.cloudflare_worker.main["folio-api"]
  id = "${var.account_id}/e88d2b16d18b44cda4659f7fa18d373c"
}

import {
  to = module.folio.cloudflare_worker.main["folio-web"]
  id = "${var.account_id}/034786736c5a4eb49b41056b60c34da2"
}

import {
  to = module.folio.cloudflare_d1_database.main["folio-db"]
  id = "${var.account_id}/9ff2b93f-eacf-41b4-85a7-10c633b386f3"
}
