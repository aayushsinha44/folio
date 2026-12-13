variable "account_id" {
  description = "Cloudflare account ID"
  type        = string
}

variable "workers" {
  description = "Names of the app's Workers. Start each with the app's name."
  type        = set(string)
}

variable "databases" {
  description = "The app's D1 databases: name to location hint, such as apac. Null for one that was imported."
  type        = map(string)
  default     = {}
}
