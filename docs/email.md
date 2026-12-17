# Email

Every app sends its emails from `hello@aayushsinha.me`, and mail sent to that address reaches the owner's own inbox. Both are set up once, by hand, in the Cloudflare dashboard.

Do receiving first, as it creates the domain's mail records that sending builds on.

## 1. Receiving

1. Open **Email → Email Routing** for `aayushsinha.me`, and turn it on. Let Cloudflare add the MX and SPF records it asks for.
2. Under **Destination addresses**, add your own inbox. Cloudflare emails it a link titled "Verify your email address": open it.
3. Under **Routing rules**, add a custom address `hello@aayushsinha.me` that forwards to that inbox.
4. Send an email to `hello@aayushsinha.me` from another account. It should arrive within a minute.

Your inbox stays in the dashboard only. Do not write it into this public repository.

## 2. Sending

1. Open **Email Service → Email Sending**. Cloudflare moves this page now and then: search the dashboard for "Email Sending" if it is not there.
2. Click **Onboard domain** and choose `aayushsinha.me`.
3. Let Cloudflare add the records it asks for. A domain can have only one SPF record: if one already exists, add Cloudflare's `include:` to it rather than create a second one.
4. Wait until the domain shows as verified. It usually takes a few minutes.

Each app's address is in its `api/wrangler.jsonc`, under `vars` (`EMAIL_FROM`) and `send_email`. Nothing goes into Secrets Store.

To check, create an account on one of the apps with an address you can read. The welcome email should arrive within a minute, from `hello@aayushsinha.me`, and replying to it reaches your inbox.

## If something goes wrong

- **Nothing is forwarded:** the destination address is not verified. Send the link again under **Destination addresses**.
- **No welcome email, and the API's logs show a sending error:** the domain is not verified for sending yet, see step 2.
- **Emails land in spam:** check that there is exactly one SPF record, and that the DKIM records from step 2 exist.
