variable "account_id" {
  description = "Cloudflare account ID"
  type        = string
}

variable "app" {
  description = "The app's name, which each alert's name starts with."
  type        = string
}

variable "email" {
  description = "Address that gets the alerts"
  type        = string
}

variable "alerts" {
  description = "Alerts by name. Each emails when `value`, worked out from the last `minutes` of `dataset`, is above `above`."
  type = map(object({
    description = string
    dataset     = string
    value       = string
    where       = string
    minutes     = number
    above       = number
  }))
}
