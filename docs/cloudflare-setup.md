# Cloudflare setup

Do this once for the repository. Names starting with `folio` are Folio's. After that, GitHub Actions creates and updates all the infrastructure.

## 1. Prepare Cloudflare

In the [Cloudflare dashboard](https://dash.cloudflare.com):

1. Create a separate account for this project, such as `folio`. This keeps it isolated from your other projects. Switch to it. A shared account also works: everything this project creates is named `folio-` or `FOLIO_`.
2. Open **R2** and activate it. It may ask for a payment method.
3. Open **Secrets Store** and create a store if there is none. Put its ID in `apps/folio/api/wrangler.jsonc`.
4. Copy the **account ID**.

## 2. Create an API token

Create an API token limited to this account. It needs all of these permissions. The last five are for the zone `aayushsinha.me`:

| Permission | Access |
|---|---|
| Workers Scripts | Edit |
| D1 | Edit |
| Workers R2 Storage | Edit |
| Secrets Store | Edit |
| Workers Routes | Edit |
| Zone | Read |
| Zone WAF | Edit |
| Single Redirect | Edit |
| Transform Rules | Edit |

Cloudflare shows the token, an S3 access key ID and an S3 secret access key. Copy all three now, because they are shown only once. You do not need the S3 endpoint: it is built from the account ID.

A token created from the R2 page may cover only R2. Check that it also has the others.

## 3. Add them to GitHub

In the repository, under **Settings → Secrets and variables → Actions**:

| Name | Kind | Value |
|---|---|---|
| `CLOUDFLARE_API_TOKEN` | Secret | The token |
| `R2_ACCESS_KEY_ID` | Secret | The S3 access key ID |
| `R2_SECRET_ACCESS_KEY` | Secret | The S3 secret access key |
| `CLOUDFLARE_ACCOUNT_ID` | Variable | The account ID |

## 4. Run it

Under **Actions**, open the **Infra** workflow and choose **Run workflow** on `main`. It creates the state bucket, two Workers, the database and the app's secrets. Running it again is safe: it only applies what changed.

Then run **Deploy Folio** the same way. It migrates the database and publishes both Workers.

## 5. Set the secrets

In the Cloudflare dashboard, open **Secrets Store** and create these secrets, with the scope `workers`. Deploying fails until they exist:

- `FOLIO_BETTER_AUTH_SECRET`: a random value. Generate it with `openssl rand -base64 32`.
- `FOLIO_GOOGLE_CLIENT_ID` and `FOLIO_GOOGLE_CLIENT_SECRET`: see [google-login.md](../apps/folio/docs/google-login.md).

Cloudflare never shows a value again after you save it, so keep a copy in your password manager.

## If something goes wrong

- **`Please enable R2` (code 10042):** R2 is not active in this account. See step 1.
- **`tls: handshake failure` from R2:** R2 was only just activated and its address is not ready yet. Wait a few minutes and re-run the job.
