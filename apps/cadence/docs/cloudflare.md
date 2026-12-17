# Cloudflare secrets

The repository's own [Cloudflare setup](../../../docs/cloudflare-setup.md) must be done first. Terraform then creates Cadence's Workers, its database `cadence-db` and its bucket `cadence-media`.

## 1. Create the secrets

In the Cloudflare dashboard, open **Secrets Store** and create each secret with the scope `workers`. A deploy fails while one that the code uses is missing, so add each before the change that needs it.

Signing in needs nothing new: Cadence uses Folio's `FOLIO_BETTER_AUTH_SECRET`, `FOLIO_GOOGLE_CLIENT_ID` and `FOLIO_GOOGLE_CLIENT_SECRET`.

| Name | Value | Needed for |
|---|---|---|
| `CADENCE_TOKEN_KEY` | A random value: `openssl rand -base64 32`. Encrypts the channels' tokens in the database | Connecting channels |
| `CADENCE_YOUTUBE_CLIENT_ID` | See [youtube.md](youtube.md) | Posting to YouTube |
| `CADENCE_YOUTUBE_CLIENT_SECRET` | See [youtube.md](youtube.md) | Posting to YouTube |
| `CADENCE_INSTAGRAM_APP_ID` | See [instagram.md](instagram.md) | Posting to Instagram |
| `CADENCE_INSTAGRAM_APP_SECRET` | See [instagram.md](instagram.md) | Posting to Instagram |

Cloudflare never shows a value again after you save it, so keep a copy in your password manager. Changing `CADENCE_TOKEN_KEY` later disconnects every channel.

## The video bucket needs no key

Videos are sent through the API, in parts of 20 MB, so the API reaches the bucket through its own binding and no R2 API token is needed. Instagram will fetch videos from an address that the API signs itself.
