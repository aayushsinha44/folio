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

Do [docs/cloudflare-setup.md](docs/cloudflare-setup.md) once, and each app's own setup. GitHub Actions does the rest:

| Workflow | Runs when | Does |
|---|---|---|
| CI | Anything changes | Checks everything |
| Infra | `infra/` changes | Shows the Terraform plan on a pull request, applies it on `main` |
| Deploy Folio | Folio or something it is built from changes on `main` | Checks, migrates the database, deploys the API and the web app |

Change infrastructure and code in separate pull requests. When code needs something new in Cloudflare, merge the infrastructure first and wait for it to apply: the two workflows do not wait for each other.

## Adding an app

1. In one pull request, add `infra/<app>.tf`, using `modules/app`. Start its Cloudflare resources and secrets with its name.
2. In the next, put its projects in `apps/<app>/`, each with `id: "<app>-<project>"` in its `moon.yml`.
3. Copy `.github/workflows/deploy-folio.yml` to `deploy-<app>.yml` and change the names and paths.
