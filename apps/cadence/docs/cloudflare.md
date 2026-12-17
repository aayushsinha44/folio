# Cloudflare secrets

The repository's own [Cloudflare setup](../../../docs/cloudflare-setup.md) must be done first. Terraform then creates Cadence's Workers, its database `cadence-db` and its bucket `cadence-media`.

## 1. Create the secrets

In the Cloudflare dashboard, open **Secrets Store** and create each secret with the scope `workers`. A deploy fails while one that the code uses is missing, so add each before the change that needs it.

| Name | Value | Needed for |
|---|---|---|
| `CADENCE_BETTER_AUTH_SECRET` | A random value: `openssl rand -base64 32` | Signing in |
| `CADENCE_GOOGLE_CLIENT_ID` | Folio's Google client ID, see [google-login.md](google-login.md) | Signing in |
| `CADENCE_GOOGLE_CLIENT_SECRET` | Folio's Google client secret | Signing in |
| `CADENCE_TOKEN_KEY` | A random value: `openssl rand -base64 32`. Encrypts the channels' tokens in the database | Connecting channels |
| `CADENCE_R2_ACCESS_KEY_ID` | From step 2 | Uploading videos |
| `CADENCE_R2_SECRET_ACCESS_KEY` | From step 2 | Uploading videos |
| `CADENCE_YOUTUBE_CLIENT_ID` | See [youtube.md](youtube.md) | Posting to YouTube |
| `CADENCE_YOUTUBE_CLIENT_SECRET` | See [youtube.md](youtube.md) | Posting to YouTube |
| `CADENCE_INSTAGRAM_APP_ID` | See [instagram.md](instagram.md) | Posting to Instagram |
| `CADENCE_INSTAGRAM_APP_SECRET` | See [instagram.md](instagram.md) | Posting to Instagram |

Cloudflare never shows a value again after you save it, so keep a copy in your password manager. Changing `CADENCE_TOKEN_KEY` later disconnects every channel.

## 2. Create a key for the video bucket

Browsers upload videos straight to R2, and Instagram downloads them from it, each with a short-lived signed address. The API signs those addresses with this key.

1. Open **R2 → Manage API tokens** and choose **Create Account API token**.
2. Name it `cadence-media`.
3. Permissions: **Object Read & Write**.
4. Under **Specify bucket(s)**, choose **Apply to specific buckets only** and pick `cadence-media`. Create the token after Terraform has created the bucket.
5. Create it, and copy the **Access Key ID** and **Secret Access Key** into the two secrets above. They are shown only once.

The token can only reach that one bucket, so it cannot change anything else in the account.
