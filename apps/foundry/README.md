# Foundry page

**The front page of this repository, at [foundry.aayushsinha.me](https://foundry.aayushsinha.me).** It says what Foundry is, lists its apps with their live addresses and their code, and links to GitHub.

It is a single page, built to plain HTML, with no server code.

## Run locally

After [setting up the repository](../../README.md#set-up), from anywhere in it:

```bash
pnpm moon run foundry-web:dev
```

Open http://localhost:5175.

## Deploy

A change to it merged into `main` is deployed by GitHub Actions. Terraform creates its Worker, in `infra/foundry.tf`.

The rules for changing it are in [AGENTS.md](AGENTS.md).
