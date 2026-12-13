# Emails when a number in Workers Analytics Engine gets too high. In the dashboard these
# are under Alerts > Monitors.

terraform {
  required_providers {
    cloudflare = {
      source = "cloudflare/cloudflare"
    }
  }
}

resource "cloudflare_notification_policy" "main" {
  for_each = var.alerts

  account_id     = var.account_id
  name           = "${var.app}-${each.key}"
  description    = each.value.description
  alert_type     = "custom_analytics"
  enabled        = true
  alert_interval = "6h" # How often to email again while it lasts.

  filters = {
    source = ["sql_api"]
    selectors = [join(" ", [
      "SELECT ${each.value.value} AS value",
      "FROM events.analyticsEngine.${each.value.dataset}",
      "WHERE accountTag = '${var.account_id}'",
      "AND timestamp >= NOW() - INTERVAL '${each.value.minutes}' MINUTE",
      "AND ${each.value.where}",
    ])]
    alert_trigger_preferences              = ["threshold"]
    alert_trigger_preferences_operator     = [">"]
    alert_trigger_preferences_value        = [tostring(each.value.above)]
    alert_trigger_preferences_short_window = ["${each.value.minutes}m"]
    execution_interval                     = ["5m"]
  }

  mechanisms = {
    email = [{ id = var.email }]
  }
}
