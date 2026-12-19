# Folio

**See where your money goes, on your own or with the people you share it with.**

Folio is an expense tracker for a home, a trip, an office or a project. It runs at [folio.aayushsinha.me](https://folio.aayushsinha.me) and installs on a phone like an app. It is early and open to anyone, so use dummy data for now.

## What you can do

- **Books:** keep each thing's expenses apart, and view them by week, month, quarter, year or all together. Each book is in rupees or dollars.
- **Expenses:** record what was spent, by whom and when, with a category and tags that you create as you type. Filter by person, category or tag.
- **Sharing:** invite people with a link or by email. You can also record expenses for someone who does not use the app.
- **Reports:** each person's share of the total, and spending by category and tag.
- **Budgets:** limit the whole book, a category, a person or a tag, and see how much is left.
- **Alerts:** get an email when a budget reaches a level you chose.
- **AI tools:** connect any tool that takes a remote MCP server, such as Claude or Cursor, at `https://folio.aayushsinha.me/mcp`. The Agents page, in the menu under your picture, has the steps.
- **Import and export:** expenses as CSV, and a book's settings as JSON.
- **Sign in** with Google or with email and password.

It does not split expenses between people, convert currencies or work offline.

## How it works

```
Browser ──▶ web Worker ──/api/*──▶ API Worker ──▶ D1 database
            (app files)             │
                                    ├──▶ Cloudflare Email Service
                                    └──  daily budget check, 9:00 India time
```

The app is a React single-page app: the browser downloads it once, then only asks the API for data. The web Worker serves its files and passes `/api/*` to the API Worker through a service binding, so the API has no public address of its own.

| Path | What it is |
|---|---|
| `api` | API Worker: Hono, Drizzle, D1, Better Auth, React Email |
| `web` | The app: React, React Router, Tailwind |
| `shared` | Schemas, types and rules used by both |
| `brand` | The logo, for use outside the app |
| `docs` | One-time setup |

The API is hexagonal: dependencies point inward, `adapters` → `application` → `domain`, and `api/src/container.ts` is the only place that wires them together.

## Run locally

After [setting up the repository](../../README.md#set-up), from anywhere in it:

```bash
pnpm moon run folio-api:local-secrets   # first time only
pnpm moon run folio-web:dev
```

Open http://localhost:5173 and create an account with any email and password. This runs the app and the API with a local database. Google login does not work locally, because the local secrets are placeholders.

## Tasks

| Command | Does |
|---|---|
| `pnpm moon run folio-api:test` | Runs the API tests, on a temporary database |
| `pnpm moon run folio-api:db-generate` | Creates a migration after a change to the database schema |
| `pnpm moon run folio-api:db-migrate` | Applies migrations to the local database |
| `pnpm moon run folio-api:email-preview` | Shows the emails in the browser, on port 3001 |
| `pnpm moon run folio-api:dev` | Runs the API alone, on port 8787. `folio-web:dev` already starts it |

## Deploy

A change to Folio merged into `main` is deployed by GitHub Actions. Before the first deploy, set up [Cloudflare](../../docs/cloudflare-setup.md) and [Google login](docs/google-login.md).

The rules for changing the app, and the decisions behind it, are in [AGENTS.md](AGENTS.md).
