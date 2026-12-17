variable "account_id" {
  description = "Cloudflare account ID"
  type        = string
}

variable "workers" {
  description = "Names of the app's Workers. Start each with the app's name."
  type        = set(string)
}

variable "databases" {
  description = "The app's D1 databases: name to location hint."
  type        = map(string)
  default     = {}
}

variable "buckets" {
  description = "The app's R2 buckets, by name. Browsers on upload_origins may upload to them."
  type = map(object({
    location       = string
    upload_origins = optional(list(string), [])
  }))
  default = {}
}

variable "queues" {
  description = "The app's queues, by name. Start each with the app's name."
  type        = set(string)
  default     = []
}

variable "kv_namespaces" {
  description = "The app's Workers KV namespaces, by name. Start each with the app's name."
  type        = set(string)
  default     = []
}
