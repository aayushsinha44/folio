# Email

Every app sends its emails from `hello@aayushsinha.me`, and mail sent to that address reaches the owner's own inbox.

| What | How | Who sets it up |
|---|---|---|
| Receiving: mail to `hello@` is forwarded to your inbox | Cloudflare Email Routing | Terraform, in `infra/email.tf` |
| Sending: apps send as `hello@` | Cloudflare Email Service | You, once, in the dashboard |

Do receiving first, as it creates the domain's mail records that sending builds on.

## 1. Receiving

1. Add your inbox to GitHub. Under **Settings → Environments**, in both `production` and `plan`, add the environment secret `EMAIL_FORWARD_TO` with your address, such as a Gmail address. It is not secret, but as a secret it stays out of this public repository and its logs.
2. Check that both Cloudflare API tokens have the Email Routing and DNS permissions in [cloudflare-setup.md](cloudflare-setup.md). Add them to existing tokens under **My Profile → API Tokens → Edit**.
3. Merge the change, and let the **Infra** workflow apply it. It turns on Email Routing for `aayushsinha.me` and forwards `hello@` to your inbox.
4. Cloudflare emails your inbox a link titled "Verify your email address". Open it. Nothing is forwarded until you do.
5. Send an email to `hello@aayushsinha.me` from another account. It should arrive within a minute.

## 2. Sending

1. In the Cloudflare dashboard, open **Email Service → Email Sending**. Cloudflare moves this page now and then: search the dashboard for "Email Sending" if it is not there.
2. Click **Onboard domain** and choose `aayushsinha.me`.
3. Let Cloudflare add the records it asks for. A domain can have only one SPF record: if Cloudflare says one already exists, let it add its own `include:` to the existing record rather than create a second one.
4. Wait until the domain shows as verified. It usually takes a few minutes.

Each app's address is in its `api/wrangler.jsonc`, under `vars` (`EMAIL_FROM`) and `send_email`. Nothing goes into Secrets Store.

To check, create an account on one of the apps with an address you can read. The welcome email should arrive within a minute, from `hello@aayushsinha.me`. Replying to it reaches your inbox.

## If something goes wrong

- **The Infra plan fails with an authentication error:** a token is missing one of the Email Routing or DNS permissions, see step 1.2.
- **Nothing is forwarded:** the link from step 1.4 was not opened. Find it in **Email → Email Routing → Destination addresses**, where you can send it again.
- **No welcome email, and the API's logs show a sending error:** the domain is not verified for sending yet, see step 2.
- **Emails land in spam:** check that there is exactly one SPF record, and that the DKIM records from step 2 exist.
