# Cadence

Schedules Reels and Shorts to YouTube and Instagram, at https://cadence.aayushsinha.me. Its name is set in `web/app/lib/app-name.ts`. See [README.md](README.md) for setup and commands, and the [root guide](../../AGENTS.md) for the rules every app follows.

Paths here are from this folder. Cadence is built like Folio: read [Folio's guide](../folio/AGENTS.md) for the API's layers, the web app and the design rules, which apply here too. This file has only what differs.

## Decisions

- Sign-in is the same as Folio's: Google, or an email and password that the welcome email asks to confirm. Cadence has its own tables in `cadence-db`. The shared parts of Better Auth are in `../../packages/auth`, and of the emails in `../../packages/email`.
- **Emails** are sent by Cloudflare Email Service from `hello@aayushsinha.me`, shared by every app, see `../../docs/email.md`. Replies reach the owner through Email Routing. So far only the welcome, which asks to confirm the address unless Google already has. Its colours are in `api/src/adapters/email/cadence.ts`.
- **Personal use:** the landing page, sign-up, `/terms` and `/privacy` say that Cadence is a personal project, and that anyone who wants privacy should run their own copy. Keep the privacy policy in step with what is stored, and change `LEGAL_UPDATED` in `web/app/lib/legal.ts` when either page changes. The policy also has what Google's audit asks for: the YouTube terms, the Limited Use statement and how to remove access.
- **Exception to the secret naming rule, chosen by the owner:** sign-in uses Folio's secrets, `FOLIO_BETTER_AUTH_SECRET` and `FOLIO_GOOGLE_CLIENT_*`, and Folio's Google client. Replacing one affects both apps. Every other Cadence secret starts with `CADENCE_`.
- Videos go from the browser straight to R2 (`cadence-media`) with a signed address, never through a Worker, which accepts at most 100 MB.
- **Channels are generic.** Each platform is one adapter behind a port: connect (OAuth), refresh its token, and publish. Adding a platform adds one adapter and changes nothing else.
- A **post** is one video with its title, caption, tags and time. It has one target per channel, which keeps that channel's status, the platform's id for the post, and its error.
- **Scheduling:** one Cloudflare Workflow per post. YouTube uploads at once with `publishAt`, and YouTube makes it public on time. Instagram has no scheduling, so the Workflow sleeps until the time and then publishes.
- Channel tokens are encrypted in the database with `CADENCE_TOKEN_KEY`.
- YouTube uploads stay private until Google approves the project's audit, see `docs/youtube.md`. Instagram works in development mode, for accounts added as testers.

## Design

- Cadence's brand colours replace the shared ones in `web/app/app.css`. They are also in `root.tsx` and `web/public/icons/icon.svg`.
