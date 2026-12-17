# Cadence

**Upload a video once, pick a time, and it is posted to YouTube and Instagram for you.**

Cadence schedules Reels and Shorts. It runs at [cadence.aayushsinha.me](https://cadence.aayushsinha.me). So far it has the landing page and sign-in with Google. Connecting channels, uploading and scheduling come next.

## How it works

```
Browser ──▶ web Worker ──/api/*──▶ API Worker ──▶ D1 database
            (app files)
```

| Path | What it is |
|---|---|
| `api` | API Worker: Hono, Drizzle, D1, Better Auth |
| `web` | The app: React, React Router, Tailwind |
| `docs` | One-time setup: Cloudflare, Google, YouTube and Instagram |

## Run locally

After [setting up the repository](../../README.md#set-up), from anywhere in it:

```bash
pnpm moon run cadence-api:local-secrets   # first time only
pnpm moon run cadence-web:dev
```

Open http://localhost:5174. It runs next to Folio, which uses ports 5173 and 8787. Signing in needs Google, which does not work locally because the local secrets are placeholders. The API tests sign in with a stand-in for Google.

## Tasks

| Command | Does |
|---|---|
| `pnpm moon run cadence-api:test` | Runs the API tests, on a temporary database |
| `pnpm moon run cadence-api:db-generate` | Creates a migration after a change to the database schema |
| `pnpm moon run cadence-api:dev` | Runs the API alone, on port 8788. `cadence-web:dev` already starts it |

## Deploy

A change to Cadence merged into `main` is deployed by GitHub Actions. Before the first deploy, follow the [setup guides](docs/README.md).

The rules for changing the app, and the decisions behind it, are in [AGENTS.md](AGENTS.md).
