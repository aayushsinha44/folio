# Everything this repository has in Cloudflare. One file per app, and modules/ for
# what apps have in common. Wrangler deploys the code, see each wrangler.jsonc.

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
  # The bucket keeps its first name, because renaming it means moving the state.
  backend "s3" {
    bucket                      = "folio-terraform-state"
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
