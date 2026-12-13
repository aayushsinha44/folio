# Digest

Collects posts from engineering, AI and tech sources, so that the owner can keep up with them. See [README.md](README.md) for setup and commands, and the [root guide](../../AGENTS.md) for the rules every app follows.

Paths here are from this folder.

## API: hexagonal

- Dependencies point inward: `adapters` → `application` → `domain`. Wire them only in `container.ts`.
- Digest shares nothing with Folio. Code both need goes in `packages/`.

## Sources

- Adding a source is one entry in `api/src/sources`. Prefer its feed. Use `links` for a site without one, and write a new reader only when no kind fits.
- Run it locally and look at what was saved before adding it: some feeds cover the whole company, and some sites answer with an empty page.
- Respect a site that forbids or blocks automated reading. Take its posts from Hacker News instead.
- Save the title, summary, link and date, never the article.
- A source that fails is logged and tried again in the next run. It never stops the others.
- `POSTS_PER_SOURCE` in `api/wrangler.jsonc` is how many of the newest posts a run takes from each source.

## Plans

- A reading page with two columns: new posts, and older ones worth reading.
- Older posts, beyond what the feeds hold.
- Financial news about the broader markets, not single stocks, as another topic.
