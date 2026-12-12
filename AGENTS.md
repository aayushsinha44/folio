# Agent guide

Expense management app on Cloudflare Workers. See [README.md](README.md) for setup, commands and deployment.

Keep this file short and current: when the owner states a lasting preference or decision, add it here.

## Working with the owner

- For a new feature or a big choice, recommend an approach with its tradeoffs and agree on it before writing code.
- Say so when a suggestion is not a good fit, and why.
- Ask before committing, pushing, deploying or creating anything in an external account.
- Never ask for secrets in chat. The owner adds them to GitHub or a local file.
- Test changes by running them, and say clearly what was not tested. To test signed-in pages, run the app locally and create a throwaway account with an email and password. Never sign in or create accounts on the live site.

## Code

Non-negotiable: code is simple, concise, modular, layered and DRY, with no big files.

- **Simple and concise:** write the least code that solves the problem. Add nothing until it is needed, and remove what is no longer used.
- **Small files:** one purpose per file. Split a file when it takes on a second one.
- **Layered:** build on common layers and import them, so a change in the common layer reaches everything that uses it.
- **DRY:** look for existing code before writing new code. Follow the pattern already used for the same problem.
- **Libraries:** code used by more than one project, and reusable UI components, go in a package under `packages/`.
- **Tooling:** run tasks through moon and prefer its toolchains and shared tasks over custom scripts.
- TypeScript everywhere. Use current stable versions, and note the reason when pinning an older one.
- Add a dependency, tool or config file only if it earns its place. No Docker: everything runs as local processes.

## API: hexagonal

- Dependencies point inward: `adapters` → `application` → `domain`.
- `domain` holds rules. `application` holds one class per use case and the ports (interfaces) it needs. A route that only reads or deletes may call a repository directly. `adapters` holds HTTP and database code.
- Inject dependencies through constructors. Wire them only in `container.ts`. No DI library.
- Add ports only at real boundaries: database, auth, email.
- Test use cases with in-memory adapters, and routes with `test/client.ts`, which uses a temporary database.

## Web

- Routes load data and compose components. Generic components live in `packages/ui`, app-specific ones in `apps/web/app/components`.
- Only server code (`*.server.ts`, loaders, actions) calls the API, through the service binding.
- Installable as an app on phones. Online only: no offline storage or sync.

## Packages

- `packages/shared`: schemas and types used by both the API and web. Validate input with them.
- `packages/ui`: generic React components with no knowledge of the app.

## Stack decisions

- Hono, Drizzle, D1, React Router (SSR), Tailwind.
- Login: Better Auth, with Google and with email and password. Tables: `users`, `sessions`, `accounts` (how a user signs in) and `verifications`. The last two are required by Better Auth.
- A session is one device. Its token is our own JWT, stored in `sessions` and in an `HttpOnly` cookie. Signing out deletes the row. It lasts `SESSION_DAYS`, set in `apps/api/wrangler.jsonc`.
- Put pages that need a signed-in user inside `routes/app/layout.tsx`, and API routes behind `requireUser`.
- The session says only who the user is. Check access to books in the database on every request.
- pnpm installs packages, moon runs tasks. Put tasks shared by several projects in `.moon/tasks`. No `package.json` scripts.
- Node version comes from `.nvmrc` (latest LTS).
- Terraform creates Cloudflare resources. Wrangler deploys Worker code. Keep names in `main.tf` and `wrangler.jsonc` the same.
- Terraform runs only in GitHub Actions, with its state in R2. CI creates that bucket, because Terraform cannot create the place its own state lives.
- The app is public and anyone can sign up: use dummy data only for now. Every push to `main` deploys.
- Wrangler owns Worker settings such as the public address and logs, so Terraform ignores them.
- `@cloudflare/vite-plugin` stays on v1 for now: v2 was released in December 2026 and replaces `wrangler.jsonc` with a new format.

## Secrets

- The app's secrets live in Cloudflare Secrets Store. `apps/infra/secrets.tf` lists their names with a placeholder value, and the owner sets the real values in the Cloudflare dashboard.
- The Cloudflare account is shared with other projects. Start every resource name with `expense-` and every secret name with `EXPENSE_`. The binding in code has no prefix: `EXPENSE_GOOGLE_CLIENT_ID` is `env.GOOGLE_CLIENT_ID`.
- Never put a real value in Terraform, whose state would hold it in plain text, or in this public repository.
- `apps/api/wrangler.jsonc` maps each secret to the API Worker under `secrets_store_secrets`. Wrangler owns this mapping because each deploy replaces the Worker's bindings. Read one with `await env.NAME.get()`.
- Config that is not sensitive goes under `vars` in `wrangler.jsonc`.
- This repository's GitHub secrets hold only what its CI needs to deploy.

## Product decisions

- A **book** is what people manage expenses in together, such as Home or a trip. An **expense** has a name, amount, category, tags, who paid, and a date.
- A book's **period** (none, weekly, monthly, quarterly, yearly) only decides how expenses are grouped by date for viewing. Nothing resets. Weeks start on Monday.
- Each book has one currency, INR or USD. The form suggests one from the visitor's timezone, which Cloudflare provides.
- Roles are `admin` and `member`. An admin has no extra powers yet.
- Categories and tags belong to a book and are created by using a new name. Upper and lower case count as the same.
- An invite is for one named person, works once, and lasts 30 days. Until they join, `expenses.paid_by` holds the invite's id. Joining replaces it with their user id and deletes the invite.
- Store money as integers in the smallest unit (paise, cents).
- No expense splitting. No budget limits yet.

## Charts

- Use bars, not pies. Each person keeps one colour everywhere, from `lib/series.ts`. Always show the exact numbers too.

## Gotchas

- No foreign keys: only our code writes to the database. Use unique constraints and indexes, and delete related rows in code.
- Change the database only through Drizzle migrations, never by recreating it in Terraform. Committed migrations are never edited.
- D1 has no interactive transactions. Use Drizzle's `batch` for writes that belong together. Never use it for reads with joins: columns with the same name get mixed up. Use `Promise.all`.
- moon skips `utility` tasks when `CI` is set. Deploy steps opt in with `moon exec --ignore-ci-checks`.
