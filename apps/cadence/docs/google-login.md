# Google sign-in

Cadence signs people in with Folio's Google client, but keeps its own users in its own database. This needs no new Google project, only two more addresses on Folio's client.

The Google screen will say **Folio** when someone signs in to Cadence, as the name comes from Folio's project. If that matters later, give Cadence its own client in the YouTube project from [youtube.md](youtube.md), and swap the two secrets below.

## 1. Allow Cadence's addresses

1. Open the [Google Cloud console](https://console.cloud.google.com) and pick the `folio` project.
2. Open [Clients](https://console.cloud.google.com/auth/clients) and click `folio-web`.
3. Under **Authorized redirect URIs**, add both of these exactly, and keep Folio's:

   ```
   https://cadence.aayushsinha.me/api/auth/callback/google
   ```

   ```
   http://localhost:5174/api/auth/callback/google
   ```

4. Click **Save**. It can take from five minutes to a few hours to apply.

## 2. Add them to the secret store

Create these in Cloudflare **Secrets Store**, with the same values as Folio's `FOLIO_GOOGLE_CLIENT_ID` and `FOLIO_GOOGLE_CLIENT_SECRET`. Copy them from your password manager, as Cloudflare does not show saved values:

| Name | Value |
|---|---|
| `CADENCE_GOOGLE_CLIENT_ID` | Folio's client ID |
| `CADENCE_GOOGLE_CLIENT_SECRET` | Folio's client secret |

Each app has its own copy, so that changing one never breaks the other.

## If something goes wrong

- **`redirect_uri_mismatch`:** the address does not match exactly. Check for `http` instead of `https`, a trailing slash, or port `5173` instead of `5174`.
