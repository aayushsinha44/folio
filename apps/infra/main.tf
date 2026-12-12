terraform {
  required_version = ">= 1.11"

  required_providers {
    cloudflare = {
      source  = "cloudflare/cloudflare"
      version = "~> 5.30"
    }
  }

  # State lives in Cloudflare R2, which speaks the S3 API. The create-state-bucket
  # task creates the bucket. Endpoint and keys come from AWS_* variables set in CI.
  backend "s3" {
    bucket                      = "expense-terraform-state"
    key                         = "terraform.tfstate"
    region                      = "auto"
    use_path_style              = true
    skip_credentials_validation = true
    skip_metadata_api_check     = true
    skip_region_validation      = true
    skip_requesting_account_id  = true
    skip_s3_checksum            = true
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

  # Wrangler manages these. Without this, each apply would reset them to the
  # provider's defaults, which turns off the public address and logs.
  lifecycle {
    ignore_changes = [logpush, observability, previews_base_config, subdomain, tags, tail_consumers]
  }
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
