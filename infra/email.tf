# Mail to hello@aayushsinha.me reaches the owner's inbox. Every app sends from that address
# with Cloudflare Email Service, which is set up in the dashboard, see docs/email.md.

variable "email_forward_to" {
  description = "The inbox that mail to hello@ is forwarded to. Set from GitHub, so it stays out of this public repository and its logs."
  type        = string
  sensitive   = true
}

# Turns on Email Routing for the zone, with the MX and SPF records it needs.
resource "cloudflare_email_routing_dns" "main" {
  zone_id = data.cloudflare_zone.main.zone_id
  name    = local.zone_name
}

# Cloudflare emails this address a link, which must be opened once before anything is forwarded.
resource "cloudflare_email_routing_address" "owner" {
  account_id = var.account_id
  email      = var.email_forward_to
}

resource "cloudflare_email_routing_rule" "hello" {
  zone_id = data.cloudflare_zone.main.zone_id
  name    = "hello to the owner"
  enabled = true

  matchers = [{ type = "literal", field = "to", value = "hello@${local.zone_name}" }]
  actions  = [{ type = "forward", value = [cloudflare_email_routing_address.owner.email] }]
}
