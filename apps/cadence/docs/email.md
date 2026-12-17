# Sending email

Cadence sends its emails, such as the welcome that confirms an address, with Cloudflare Email Service, from `hello@cadence.aayushsinha.me`. Cloudflare only sends from a domain that it has checked, so add Cadence's once, the same way as Folio's `folio.aayushsinha.me`.

## 1. Add the domain

1. In the Cloudflare dashboard, open **Email Service → Email Sending**. Cloudflare moves this page now and then: search the dashboard for "Email Sending" if it is not there.
2. Click **Onboard domain**, and choose `cadence.aayushsinha.me` under the zone `aayushsinha.me`.
3. Let Cloudflare add the DNS records it asks for. The zone is on Cloudflare, so this is one click.
4. Wait until the domain shows as verified. It usually takes a few minutes.

Nothing to add to Secrets Store. The address is set in `api/wrangler.jsonc`, under `vars` and `send_email`.

## Check it

After the next deploy, create an account on https://cadence.aayushsinha.me with an email address you can read. The welcome email should arrive within a minute, with a button to confirm the address.

## If something goes wrong

- **No email, and the API's logs show a sending error:** the domain is not verified yet, or the address in `wrangler.jsonc` is not on that domain.
- **The email lands in spam:** check that all the DNS records from step 3 exist, and wait a day for them to spread.

Signing up never fails because of email: the account is created, and the person can ask for a new link on the home page.
