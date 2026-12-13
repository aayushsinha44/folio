# Folio

Manage shared expenses in books (Home, Office, ...). TypeScript on Cloudflare Workers.

| Path | What it is |
|---|---|
| `apps/api` | API Worker: Hono, Drizzle, D1 |
| `apps/web` | React Router app that runs in the browser, installable, served by a Worker |
| `apps/infra` | Terraform: Workers, D1 database, secrets |
| `packages/shared` | Schemas and types used by the API and web |
| `packages/ui` | Reusable React components |

The browser only talks to the web Worker. It serves the app's files and passes `/api/*` to the API Worker through a service binding.

## Run locally

```bash
nvm install
pnpm install
pnpm moon run api:local-secrets   # first time only
pnpm moon run web:dev
```

Open http://localhost:5173. This runs the app and the API Worker with a local D1 database. Create an account with any email and password. Google login does not work locally, because the local secrets are placeholders.

`pnpm moon run api:dev` runs the API alone on http://localhost:8787. `web:dev` already starts it.

## API layers

Dependencies point inward: `adapters` → `application` → `domain`. `container.ts` is the only place that wires them together.

## Tasks

pnpm installs packages, [moon](https://moonrepo.dev) runs tasks. Tasks shared by several projects are in `.moon/tasks`, the rest in each project's `moon.yml`.

| Command | Does |
|---|---|
| `pnpm moon run :typecheck :test :build` | Checks everything, skipping what has not changed |
| `pnpm moon run api:db-generate` | Creates a migration after a change to `schema.ts` |
| `pnpm moon run api:db-migrate` | Applies migrations to the local database |

## Deployment

Do [docs/cloudflare-setup.md](docs/cloudflare-setup.md) and [docs/google-login.md](docs/google-login.md) once. GitHub Actions does the rest: it checks every pull request, and on `main` it then:

1. Creates the R2 bucket for Terraform state, if it is missing
2. Applies Terraform, which creates the Workers and the database
3. Migrates the database
4. Deploys the API Worker
5. Deploys the web Worker
