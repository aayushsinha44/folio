# Foundry page

The page at https://foundry.aayushsinha.me that introduces this repository and its apps. See [README.md](README.md) for commands, and the [root guide](../../AGENTS.md) for the rules every app follows.

- **Only files.** It is prerendered to HTML (`react-router.config.ts`), and its Worker serves `build/client` with no code, database or secrets.
- **The apps are listed in `web/app/apps.ts`**: name, tagline, live address, code on GitHub, icon and a few points. When an app goes live or changes what it does, change it there. Each icon is a copy of the app's own, in `web/public/apps/`.
- **Naming:** the app is `foundry`, so its Worker and moon project are `foundry-web`. Its package is plain `foundry-web`, as `@foundry/` is for the shared packages in `packages/`.
- Built like the other apps' web pages, from `@foundry/ui`. Its brand colour is orange, in `web/app/app.css`, `root.tsx` and `web/public/icons/icon.svg`.
