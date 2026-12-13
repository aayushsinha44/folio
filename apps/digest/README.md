# Digest

**What is new on the engineering, AI and tech blogs worth reading, in one place.**

Digest collects new posts from a list of sources and saves their title, summary, link and date. It does not copy the articles. There is no reading page yet: the posts are only in the database.

## How it works

```
every 6 hours ──▶ API Worker ──▶ readers ──▶ blogs and Hacker News
                      │
                      └──▶ D1 database
```

| Path | What it is |
|---|---|
| `api/src/sources` | Every source we follow, one file for each topic |
| `api/src/adapters/readers` | One reader for each kind of source: feed, page of links, Hacker News |

The API is hexagonal, like [Folio's](../folio/README.md#how-it-works).

## Run locally

After [setting up the repository](../../README.md#set-up):

```bash
pnpm moon run digest-api:dev
```

Open http://localhost:8788/__scheduled to collect posts. The log says how many were new in each source, and which failed. To see them, from `apps/digest/api`:

```bash
pnpm exec wrangler d1 execute DB --local --command "select source_id, title, url from posts order by published_at desc limit 20"
```

## Tasks

| Command | Does |
|---|---|
| `pnpm moon run digest-api:test` | Runs the tests, on a temporary database and without the internet |
| `pnpm moon run digest-api:db-generate` | Creates a migration after a change to the database schema |

The rules for changing the app, and the decisions behind it, are in [AGENTS.md](AGENTS.md).
