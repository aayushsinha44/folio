# Personal site

**The owner's own site, at [aayushsinha.me](https://aayushsinha.me).** It says who the owner is, where they have worked and what Foundry is, and links to GitHub, LinkedIn and email.

It is a single page, built to plain HTML, with no server code. `www.aayushsinha.me` serves it too.

## Run locally

After [setting up the repository](../../README.md#set-up), from anywhere in it:

```bash
pnpm moon run personal-web:dev
```

Open http://localhost:5176.

## Deploy

A change to it merged into `main` is deployed by GitHub Actions. Terraform creates its Worker, in `infra/personal.tf`.

The rules for changing it are in [AGENTS.md](AGENTS.md).
