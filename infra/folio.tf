module "folio" {
  source = "./modules/app"

  account_id = var.account_id
  workers    = ["folio-api", "folio-web"]
  databases  = { "folio-db" = "apac" }
}

# The API writes these datasets, which must exist before an alert can read them. Columns:
# - folio_requests: blob1 method, blob2 route, double1 status, double2 milliseconds taken
# - folio_events: blob1 event, double1 how many
module "folio_alerts" {
  source = "./modules/alerts"

  account_id = var.account_id
  app        = "folio"
  email      = var.alert_email

  alerts = {
    api-failures = {
      description = "More than 1% of API requests failed with a 5xx in 15 minutes. 4xx are left out."
      dataset     = "folio_requests"
      value       = "if(COUNT(*) = 0, 0, 100 * countIf(double1 >= 500) / COUNT(*))"
      where       = "(double1 < 400 OR double1 >= 500)"
      minutes     = 15
      above       = 1
    }
    # P95 is above 20 ms exactly when more than 5% of requests take longer than that. P90 is
    # never higher than P95, so it needs no alert. Below 20 requests, a single slow one would be over 5%.
    api-latency = {
      description = "P95 of the API is above 20 ms over 15 minutes, with at least 20 requests."
      dataset     = "folio_requests"
      value       = "if(COUNT(*) < 20, 0, 100 * countIf(double2 > 20) / COUNT(*))"
      where       = "double1 < 500"
      minutes     = 15
      above       = 5
    }
    signups = {
      description = "More than 20 people signed up in an hour."
      dataset     = "folio_events"
      value       = "SUM(double1)"
      where       = "blob1 = 'signup'"
      minutes     = 60
      above       = 20
    }
    expenses = {
      description = "More than 500 expenses were added in a day."
      dataset     = "folio_events"
      value       = "SUM(double1)"
      where       = "blob1 = 'expense_added'"
      minutes     = 1440
      above       = 500
    }
  }
}
