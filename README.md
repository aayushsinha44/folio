# Expense tracking

Manage shared expenses in books (Home, Office, ...). TypeScript on Cloudflare Workers.

| Path | What it is |
|---|---|
| `apps/api` | API Worker: Hono, Drizzle, D1 |
| `apps/web` | Web Worker: React Router (SSR), installable as an app |
| `apps/infra` | Terraform: Workers, D1 database, R2 bucket |
| `packages/shared` | Schemas and types used by both |

The browser only talks to the web Worker, which calls the API through a service binding.

## Run locally

```bash
nvm install
pnpm install
pnpm moon run web:dev
```

Open http://localhost:5173. This runs both Workers and a local D1 database.

`pnpm moon run api:dev` runs the API alone on http://localhost:8787. Do not run it alongside `web:dev`: they share a database file.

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

Create the infrastructure once by following [docs/initial-setup.md](docs/initial-setup.md).

GitHub Actions checks every pull request. On `main` it then migrates the database and deploys the API, then the web Worker. Deploys are skipped until these exist in the GitHub repository settings:

| Name | Kind | What it is |
|---|---|---|
| `CLOUDFLARE_API_TOKEN` | Secret | The token from the initial setup |
| `CLOUDFLARE_ACCOUNT_ID` | Variable | Account ID. Add it last, because it turns deploys on |
