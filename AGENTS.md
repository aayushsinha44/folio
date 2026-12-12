# Agent guide

Expense management app on Cloudflare Workers. See [README.md](README.md) for setup, commands and deployment.

Keep this file short and current: when the owner states a lasting preference or decision, add it here.

## Working with the owner

- For a new feature or a big choice, recommend an approach with its tradeoffs and agree on it before writing code.
- Say so when a suggestion is not a good fit, and why.
- Ask before committing, pushing, deploying or creating anything in an external account.
- Never ask for secrets in chat. The owner adds them to GitHub or a local file.
- Test changes by running them, and say clearly what was not tested.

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
- `domain` holds rules. `application` holds one class per use case and the ports (interfaces) it needs. `adapters` holds HTTP and database code.
- Inject dependencies through constructors. Wire them only in `container.ts`. No DI library.
- Add ports only at real boundaries: database, auth, email.
- Test use cases with in-memory adapters.

## Web

- Routes load data and compose components. Generic components live in `packages/ui`, app-specific ones in `apps/web/app/components`.
- Only server code (`*.server.ts`, loaders, actions) calls the API, through the service binding.
- Installable as an app on phones. Online only: no offline storage or sync.

## Packages

- `packages/shared`: schemas and types used by both the API and web. Validate input with them.
- `packages/ui`: generic React components with no knowledge of the app.

## Stack decisions

- Hono, Drizzle, D1, React Router (SSR), Tailwind.
- Login: Better Auth with Google. Not built yet.
- pnpm installs packages, moon runs tasks. Put tasks shared by several projects in `.moon/tasks`. No `package.json` scripts.
- Node version comes from `.nvmrc` (latest LTS).
- Terraform creates Cloudflare resources. Wrangler deploys Worker code. Keep names in `main.tf` and `wrangler.jsonc` the same.
- Terraform runs only in GitHub Actions, with its state in R2. CI creates that bucket, because Terraform cannot create the place its own state lives.
- The app is public for testing and has no login yet: use dummy data only. Every push to `main` deploys.
- Wrangler owns Worker settings such as the public address and logs, so Terraform ignores them.
- `@cloudflare/vite-plugin` stays on v1 for now: v2 was released in December 2026 and replaces `wrangler.jsonc` with a new format.

## Secrets

- Never in git or Terraform, whose state can hold them in plain text.
- Local: `apps/api/.dev.vars`.
- Not decided yet: where production secrets and config live, and how they reach the API Worker. Ask before building this.

## Product decisions

- A **book** is what people manage expenses in together, such as Home or Office. Months are views inside a book.
- A user can belong to many books, with a role in each. Invites are shareable links first, emails later.
- Each book has one currency, INR or USD, chosen when it is created. The default comes from the user's timezone.
- Store money as integers in the smallest unit (paise, cents).
- No expense splitting.

## Gotchas

- Change the database only through Drizzle migrations, never by recreating it in Terraform. Committed migrations are never edited.
- D1 has no interactive transactions. Use Drizzle's `batch`.
- moon skips `utility` tasks when `CI` is set. Deploy steps opt in with `moon exec --ignore-ci-checks`.
