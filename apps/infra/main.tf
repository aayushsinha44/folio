terraform {
  required_version = ">= 1.11"

  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "~> 5.30"
    }
  }
}

# Reads CLOUDFLARE_API_TOKEN from the environment.
provider "cloudflare" {}

variable "account_id" {
  description = "Cloudflare account ID"
  type        = string
}

# Terraform creates the Workers. Wrangler deploys their code and settings,
# and matches them by name, see "name" in each wrangler.jsonc.
resource "cloudflare_worker" "main" {
  for_each = toset(["expense-api", "expense-web"])

  account_id = var.account_id
  name       = each.key
}

# Wrangler finds this database by name, see apps/api/wrangler.jsonc.
resource "cloudflare_d1_database" "main" {
  account_id            = var.account_id
  name                  = "expense-db"
  primary_location_hint = "apac"

  read_replication = {
    mode = "disabled"
  }

  lifecycle {
    prevent_destroy = true
  }
}

# Will store this project's Terraform state, see docs/initial-setup.md.
resource "cloudflare_r2_bucket" "terraform_state" {
  account_id = var.account_id
  name       = "expense-terraform-state"
  location   = "apac"

  lifecycle {
    prevent_destroy = true
  }
}
