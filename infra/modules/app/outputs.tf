# Ids that Wrangler needs, as it cannot find these by name. They are not secret.
output "kv_namespace_ids" {
  description = "Each KV namespace's id, by name, for the app's wrangler.jsonc."
  value       = { for name, namespace in cloudflare_workers_kv_namespace.main : name => namespace.id }
}
