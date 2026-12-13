# Agent guide

Folio, an expense management app on Cloudflare Workers, at https://folio.aayushsinha.me. Its name is set in `apps/web/app/lib/app-name.ts` and the web manifest. See [README.md](README.md) for setup, commands and deployment.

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
- No server-side rendering: the app runs in the browser (`ssr: false`), so routes use `clientLoader` and `clientAction`. The web Worker only serves files and passes `/api/*` to the API through the service binding. The owner chose this so that moving around feels faster.
- Each API call from the browser is a slow round trip. Keep loaders running in parallel: no middleware, and no loader that waits for another's request when it can use what is already there (`lib/book.ts`).
- Call the API through `lib/api.ts`, so that changes empty the book cache and an ended session goes to sign-in.
- Installable as an app on phones. Online only: no offline storage or sync.

## Packages

- `packages/shared`: schemas and types used by both the API and web. Validate input with them.
- `packages/ui`: generic React components with no knowledge of the app.

## Stack decisions

- Hono, Drizzle, D1, React Router (SPA), Tailwind.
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

## Secrets

- The app's secrets live in Cloudflare Secrets Store. The owner creates them in the Cloudflare dashboard. Terraform does not manage them, because it fails when one is deleted and added again by hand.
- The Cloudflare account is shared with other projects. Start every resource name with `folio-` and every secret name with `FOLIO_`. The binding in code has no prefix: `FOLIO_GOOGLE_CLIENT_ID` is `env.GOOGLE_CLIENT_ID`.
- Never put a real value in Terraform, whose state would hold it in plain text, or in this public repository.
- `apps/api/wrangler.jsonc` maps each secret to the API Worker under `secrets_store_secrets`. Wrangler owns this mapping because each deploy replaces the Worker's bindings. Read one with `await env.NAME.get()`.
- Config that is not sensitive goes under `vars` in `wrangler.jsonc`.
- This repository's GitHub secrets hold only what its CI needs to deploy.

## Product decisions

- A **book** is what people manage expenses in together, such as Home or a trip. An **expense** has a name, amount, category, tags, who paid, and a date.
- A book's **period** (none, weekly, monthly, quarterly, yearly) only decides how expenses are grouped by date for viewing. Nothing resets. Weeks start on Monday.
- Each book has one currency, INR or USD. The form suggests the user's default. On a user's first visit, `first-visit.server.ts` works it out from their timezone, which Cloudflare provides, and saves it. They can change it in their profile.
- Roles are `admin` and `member`. Anyone in a book can edit it, its expenses and its people. Only the admin, who created it, can delete it.
- A book's currency cannot change, because amounts are not converted.
- Categories and tags belong to a book and are created by using a new name. Upper and lower case count as the same.
- Everyone expenses can be recorded for is a row in `book_people`, and `expenses.paid_by` is that row's id. `user_id` is set once they join, `invite_token` while their link is on, and neither for someone who is only tracked. Only people who joined can open the book.
- People are invited with a link, which they can also be sent by email. The address is not saved. Only someone who confirmed their own address can email invites, at most 5 a minute.
- An invite link works once, and can be turned off. Joining replaces the name that was typed with the user's own.
- Store money as integers in the smallest unit (paise, cents).
- A **budget** is a limit for each period of a book, on the whole book, a category, a person (what they paid) or a tag. They are managed in the book's Budgets tab. `budgets.target_id` is the id of what it limits, so each thing has at most one. A changed amount also applies to past periods.
- What is spent is never stored: `packages/shared/src/budget.ts` works it out from the expenses. Going over a budget is shown, but never blocks adding an expense.
- **Emails** are sent by Cloudflare Email Service from `hello@folio.aayushsinha.me`: a welcome, and budget alerts. Only people who confirmed their address get alerts. A Google login counts as confirmed.
- **Expenses are shown 100 at a time.** Paging uses a cursor, never an offset: `?after=` is the id of the last expense shown, and the list is ordered by date, time added and id. Ids are random, so they cannot be the order on their own. Totals for budgets come from the database for the whole period, never from the page. The list can be filtered by who paid, category and tag, which are kept in the address.
- **Budget alerts:** each budget has its own levels in percent (`budgets.alert_at`), and each person can turn alerts off for a book in its settings. One job (`daily-job.ts`) runs at 9:00 in India and looks at the period of the day before. `sent_alerts` makes sure each level is sent once for each period.
- **Export and import:** expenses as CSV, and settings (name, currency, period, people, categories, tags, budgets) as JSON. The rules are in `packages/shared/src/transfer`. Importing only adds: expenses the book already has are skipped, and a file with any invalid row is not imported at all. Accounts, emails and invite links are never exported.
- No expense splitting.

## Design

- Use only the colour names in `packages/ui/src/theme.css`, never Tailwind's own colours. Each has a light and a dark value. The device decides which is used, unless the person used the toggle in the nav bar (`lib/theme.ts`). Check both, in the built app too (`vite preview`), because the build rewrites `light-dark()`.
- Emails are React Email templates in `apps/api/src/adapters/email`. Build them from `EmailLayout`, and look at them with `pnpm moon run api:email-preview`. Email apps ignore CSS variables, so a colour changed in `theme.css` must be changed in `theme.ts` there too. Give every element its dark colour.
- Build pages from `packages/ui`: `Card`, `Chip`, `Button`, `EmptyState`, `ConfirmButton`. Extend those before styling something by hand.
- Creating and editing happens in a modal. Make it a route inside the page it opens over, using `ModalPage`, so it has its own address and the back button closes it.
- Give every form field an icon and a `hint` in plain words that says what it means.
- Icons come from `lucide-react`. Pair them with text, or an `aria-label` when they stand alone.
- Be personal: use the person's name where it helps.
- After something is saved, end the action with `redirectWithFlash` and one emoji. Keep emojis to greetings and good news, never in errors, warnings or labels, where icons are used.
- Never leave a click without a response. Another page or tab shows a skeleton at once (`use-opening.ts`), forms use `SubmitButton`, and modals take their data from the page they open over instead of having a loader.
- Ask with `ConfirmButton` before anything that cannot be undone.
- Most expenses are added on phones. Check every page at 375px wide.
- The logo is `apps/web/public/icons/icon.svg`. Files for other uses are in `brand/`.

## Charts

- Use bars to compare amounts. The only ring is each person's share of the total, because that is a few parts of one whole. Each person keeps one colour everywhere, from `lib/series.ts`. Always show the exact numbers too.

## Gotchas

- No foreign keys: only our code writes to the database. Use unique constraints and indexes, and delete related rows in code.
- Change the database only through Drizzle migrations, never by recreating it in Terraform. Committed migrations are never edited.
- D1 allows 100 values in a statement. Use `insertMany` when the number of rows depends on the user.
- D1 has no interactive transactions. Use Drizzle's `batch` for writes that belong together. Never use it for reads with joins: columns with the same name get mixed up. Use `Promise.all`.
- moon skips `utility` tasks when `CI` is set. Deploy steps opt in with `moon exec --ignore-ci-checks`.
