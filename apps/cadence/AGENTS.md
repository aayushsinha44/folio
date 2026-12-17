# Cadence

Schedules Reels and Shorts to YouTube and Instagram, at https://cadence.aayushsinha.me. Its name is set in `web/app/lib/app-name.ts`. See [README.md](README.md) for setup and commands, and the [root guide](../../AGENTS.md) for the rules every app follows.

Paths here are from this folder. Cadence is built like Folio: read [Folio's guide](../folio/AGENTS.md) for the API's layers, the web app and the design rules, which apply here too. This file has only what differs.

## Decisions

- Sign-in is the same as Folio's: Google, or an email and password that the welcome email asks to confirm. Cadence has its own tables in `cadence-db`. The shared parts of Better Auth are in `../../packages/auth`, and of the emails in `../../packages/email`.
- **Emails** are sent by Cloudflare Email Service from `hello@aayushsinha.me`, shared by every app, see `../../docs/email.md`. Replies reach the owner through Email Routing. So far only the welcome, which asks to confirm the address unless Google already has. Its colours are in `api/src/adapters/email/cadence.ts`.
- **Personal use:** the landing page, sign-up, `/terms` and `/privacy` say that Cadence is a personal project, and that anyone who wants privacy should run their own copy. Keep the privacy policy in step with what is stored, and change `LEGAL_UPDATED` in `web/app/lib/legal.ts` when either page changes. The policy also has what Google's audit asks for: the YouTube terms, the Limited Use statement and how to remove access.
- **Exception to the secret naming rule, chosen by the owner:** sign-in uses Folio's secrets, `FOLIO_BETTER_AUTH_SECRET` and `FOLIO_GOOGLE_CLIENT_*`, and Folio's Google client. Replacing one affects both apps. Every other Cadence secret starts with `CADENCE_`.
- **Uploads** go through the API in parts of 20 MB (`PART_BYTES`), as R2 multipart uploads through the Worker's binding: each request stays under the Worker's 100 MB, every part is checked against the user, and no R2 key is needed. Files are kept under `<userId>/<mediaId>` in `cadence-media`. A video is uploaded once, as soon as it is chosen, while the rest of the form is filled in. The browser measures its length and size, as the Worker cannot play it.
- Thumbnails are a frame of the video or an image, turned into a JPEG in the browser, as Instagram only takes JPEG covers. A file replaced before saving is thrown away by the form, and one replaced or left behind by a saved post by `SavePost` and `DeletePost`.
- **Channels** are the accounts a user links: a YouTube channel or a professional Instagram account, one row in `channels` each. Linking is OAuth through `/api/channels/:platform/connect` and `/callback`, with a state cookie that proves the user who comes back is the one who left. Each platform is one `ChannelProvider` in `api/src/adapters/platforms`. Tokens are encrypted with `CADENCE_TOKEN_KEY` and never leave the API. Linking an account again refreshes it.
- **Platforms** are listed in `shared/src/platforms.ts`, with what each takes (size, length, caption limits), and each has its settings schema in `shared/src/post.ts`. A post goes to channels: one row in `post_targets` per channel, with that platform's settings as JSON, so two channels on one platform keep their own. Common details (title, description, tags, AI) belong to the post. Unlinking a channel takes it off every post. Adding a platform adds its entry, its schema, its provider and its fields in `web/app/components/posts`.
- **Disclosures are questions, never defaults:** whether AI made or changed the video (YouTube `containsSyntheticMedia`, Instagram `is_ai_generated`), and for YouTube whether it is made for kids (`selfDeclaredMadeForKids`). Instagram has no kids setting.
- Posts are drafts until publishing is built.
- **Channels are generic.** Each platform is one adapter behind a port: connect (OAuth), refresh its token, and publish. Adding a platform adds one adapter and changes nothing else.
- A **post** is one video with its title, caption, tags and time. It has one target per channel, which keeps that channel's status, the platform's id for the post, and its error.
- **Scheduling:** one Cloudflare Workflow per post. YouTube uploads at once with `publishAt`, and YouTube makes it public on time. Instagram has no scheduling, so the Workflow sleeps until the time and then publishes.
- Channel tokens are encrypted in the database with `CADENCE_TOKEN_KEY`.
- YouTube no longer locks uploads from unaudited projects as private, see `docs/youtube.md`.
- **Instagram links with the Instagram API with Unified Login,** which Meta gives new apps in place of Instagram Login: Facebook Login for Business with the configuration in `INSTAGRAM_CONFIG_ID` (`api/wrangler.jsonc`), which holds the permissions and the redirect URL. It returns a system-user token for the accounts the user shared (`/me/assigned_instagram_accounts`), which publishes to them through `graph.facebook.com`. No Facebook Page is needed. The Meta app stays in development mode, for Instagram accounts added as testers.

## Design

- The post form is a full page, not a modal as Folio's rule asks: going back closes a modal, which would stop an upload in progress.
- Every click answers at once: another page shows `PageSkeleton` while its data loads (`useOpening` in `routes/app/layout.tsx`), with the loading bar at the top.

- Cadence's brand colours replace the shared ones in `web/app/app.css`. They are also in `root.tsx` and `web/public/icons/icon.svg`.
