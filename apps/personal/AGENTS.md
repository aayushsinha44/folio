# Personal site

The owner's site at https://aayushsinha.me. See [README.md](README.md) for commands, and the [root guide](../../AGENTS.md) for the rules every app follows.

- **Only files.** It is prerendered to HTML (`react-router.config.ts`), and its Worker serves `build/client` with no code, database or secrets.
- **Only facts from the owner, their LinkedIn or their public GitHub.** Never guess a job, date or skill: ask.
- **Links and apps are in `web/app/profile.ts`**, jobs in `web/app/work.ts` with logos in `web/public/work/`, and the words in `web/app/routes/home.tsx`. When an app goes live, add it here and in `apps/foundry/web/app/apps.ts`.
- **Contact is `hello@aayushsinha.me`.** The owner's inbox and phone number never go on the site.
- Built like the other apps' web pages, from `@foundry/ui`. Its brand colour is wine red, in `web/app/app.css`, `root.tsx` and `web/public/icons/icon.svg`.
