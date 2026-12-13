# Folio

Manage shared expenses in books (Home, Office, ...).

| Path | What it is |
|---|---|
| `api` | API Worker: Hono, Drizzle, D1 |
| `web` | React Router app that runs in the browser, installable, served by a Worker |
| `shared` | Schemas and types used by the API and web |
| `brand` | The logo, for use outside the app |

The browser only talks to the web Worker. It serves the app's files and passes `/api/*` to the API Worker through a service binding.

## Run locally

After [setting up the repository](../../README.md):

```bash
pnpm moon run folio-api:local-secrets   # first time only
pnpm moon run folio-web:dev
```

Open http://localhost:5173. This runs the app and the API Worker with a local D1 database. Create an account with any email and password. Google login does not work locally, because the local secrets are placeholders. To set it up, see [docs/google-login.md](docs/google-login.md).

`pnpm moon run folio-api:dev` runs the API alone on http://localhost:8787. `folio-web:dev` already starts it.

## API layers

Dependencies point inward: `adapters` → `application` → `domain`. `container.ts` is the only place that wires them together.

| Command | Does |
|---|---|
| `pnpm moon run folio-api:db-generate` | Creates a migration after a change to the schema |
| `pnpm moon run folio-api:db-migrate` | Applies migrations to the local database |
