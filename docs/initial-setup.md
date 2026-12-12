# Initial setup

Do this once. After that, GitHub Actions creates and updates all the infrastructure.

## 1. Prepare Cloudflare

In the [Cloudflare dashboard](https://dash.cloudflare.com):

1. Create a separate account for this project, such as `expense-management`. This keeps it isolated from your other projects. Switch to it.
2. Open **R2** and activate it. It may ask for a payment method.
3. Open **Workers & Pages** once and, if asked, choose a `workers.dev` subdomain. The app's address will use it.
4. Copy the **account ID**.

## 2. Create an API token

Create an API token limited to this account. It needs all three permissions:

| Permission | Access |
|---|---|
| Workers Scripts | Edit |
| D1 | Edit |
| Workers R2 Storage | Edit |

Cloudflare shows the token, an S3 access key ID and an S3 secret access key. Copy all three now, because they are shown only once. You do not need the S3 endpoint: it is built from the account ID.

A token created from the R2 page may cover only R2. Check that it also has the other two permissions.

## 3. Add them to GitHub

In the repository, under **Settings → Secrets and variables → Actions**:

| Name | Kind | Value |
|---|---|---|
| `CLOUDFLARE_API_TOKEN` | Secret | The token |
| `R2_ACCESS_KEY_ID` | Secret | The S3 access key ID |
| `R2_SECRET_ACCESS_KEY` | Secret | The S3 secret access key |
| `CLOUDFLARE_ACCOUNT_ID` | Variable | The account ID |

## 4. Run it

Push to `main`, or re-run the latest CI run on `main`. The **infra** job creates the state bucket, two Workers and the database. Running it again is safe: it only applies what changed.

## 5. Publish the app

When the app is ready to be public, add a variable named `DEPLOY_ENABLED` with the value `true`. The next run on `main` deploys it.
