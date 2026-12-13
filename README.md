# Foundry

Apps on Cloudflare, in one repository, with one Terraform project for their infrastructure. TypeScript.

| Path | What it is |
|---|---|
| [`apps/folio`](apps/folio/README.md) | Folio: shared expenses, budgets and reports |
| `packages/ui` | Reusable React components |
| `infra` | Terraform: what each app needs in Cloudflare |

## Set up

```bash
nvm install
pnpm install
```

Then see the app's README.

## Tasks

pnpm installs packages, [moon](https://moonrepo.dev) runs tasks. Tasks shared by several projects are in `.moon/tasks`, the rest in each project's `moon.yml`.

`pnpm moon run :typecheck :test :build` checks everything, skipping what has not changed.

## Deployment

Do [docs/cloudflare-setup.md](docs/cloudflare-setup.md) once, and each app's own setup. GitHub Actions does the rest. It checks every pull request and shows what Terraform would change. On `main` it then:

1. Creates the R2 bucket for Terraform state, if it is missing
2. Applies Terraform
3. Migrates and deploys each app

## Adding an app

1. Put its projects in `apps/<app>/`, each with `id: "<app>-<project>"` in its `moon.yml`.
2. Add `infra/<app>.tf`, using `modules/app`.
3. Add its deploy steps to `.github/workflows/ci.yml`.
4. Start its Cloudflare resources and secrets with its name.
