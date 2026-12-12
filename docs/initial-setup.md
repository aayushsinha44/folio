# Initial setup

Creates the Cloudflare infrastructure from your machine. Do this once.

Terraform creates:

- two Workers: `expense-api` and `expense-web` (empty until the first deploy)
- a D1 database: `expense-db`
- an R2 bucket: `expense-terraform-state`

## 1. Prepare Cloudflare

In the [Cloudflare dashboard](https://dash.cloudflare.com):

1. Create a separate account for this project, such as `expense-management`. This keeps it isolated from your other projects. Switch to it.
2. Open **R2** and activate it. It may ask for a payment method.
3. Open **Workers & Pages** once and, if asked, choose a `workers.dev` subdomain. The app's address will use it.
4. Copy the **account ID**.

## 2. Create an API token

Create a custom API token with these permissions, limited to the new account:

| Scope | Permission | Access |
|---|---|---|
| Account | Workers Scripts | Edit |
| Account | D1 | Edit |
| Account | Workers R2 Storage | Edit |

Keep it in your password manager. You will need it again for GitHub.

## 3. Create the infrastructure

Run these in one terminal, from the repository root. The token is typed in hidden, so it does not end up in your shell history.

```bash
cd apps/infra
```

```bash
read -s "CLOUDFLARE_API_TOKEN?API token: " && export CLOUDFLARE_API_TOKEN
```

```bash
read "TF_VAR_account_id?Account ID: " && export TF_VAR_account_id
```

```bash
terraform init
```

```bash
terraform apply
```

Check that the plan says **4 to add, 0 to change, 0 to destroy**, then type `yes`.

If it fails partway, fix the cause and run `terraform apply` again. It continues where it stopped.

## 4. Check it

```bash
terraform state list
```

It should list four resources:

```
cloudflare_d1_database.main
cloudflare_r2_bucket.terraform_state
cloudflare_worker.main["expense-api"]
cloudflare_worker.main["expense-web"]
```

## 5. Keep the state file safe

Terraform recorded what it created in `apps/infra/terraform.tfstate`. Git ignores this file, so **your copy is the only one**. Do not delete it. Without it, Terraform no longer knows these resources exist and would try to create them again.

## Next: move the state to R2

Once the steps above work, the code changes to use the new bucket as the remote backend, and `terraform init -migrate-state` copies the state file there. After that, GitHub Actions can run Terraform.
