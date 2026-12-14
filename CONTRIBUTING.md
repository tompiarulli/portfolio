# Contributing

This is a personal site, so contributions are not expected, but the setup is documented here for anyone curious and for future me.

## Setup

Requires Node 26 (pinned in `.nvmrc`, and in `package.json`'s `engines`) and pnpm 12.14.0 (pinned in `package.json`'s `packageManager`; Node no longer ships Corepack, so `npm i -g corepack && corepack enable` picks it up, or install that pnpm version directly).

```bash
pnpm install
pnpm dev        # http://localhost:3000
```

## Scripts

```bash
pnpm build         # production build, prerenders every route into dist/client/, the Worker into dist/server/
pnpm preview       # serve the production build in Cloudflare's local runtime
pnpm serve:prod    # serve the production build as Cloudflare does, compression included, on :4173
pnpm test          # vitest run (jsdom, Testing Library)
pnpm test:e2e      # Playwright smoke tests against pnpm serve:prod
pnpm lighthouse    # Lighthouse CI budgets against pnpm serve:prod
pnpm typecheck     # tsc --noEmit
pnpm lint          # oxlint
pnpm lint:fix      # oxlint --fix
pnpm format        # oxfmt
pnpm format:check  # oxfmt --check
pnpm travel:approve  # watch each travel clip under review and approve it
pnpm travel:check  # fail if a staged travel clip isn't approved
```

Run `pnpm lint && pnpm format:check && pnpm typecheck && pnpm test && pnpm build` before committing; CI runs the same five checks on every push to `main` and every pull request, plus `pnpm travel:check`. The build runs the prerender crawl, which catches broken routes and loaders. Tests sit next to the code they cover as `*.test.ts` or `*.test.tsx`; component tests render the whole desktop through `src/test/desktop.tsx`.

The end-to-end tests and Lighthouse need the production build: `pnpm build`, then `pnpm test:e2e` or `pnpm lighthouse`. Both start `scripts/serve-prod.mjs`, which runs the build in Cloudflare's local runtime (`vite preview`) behind a proxy that compresses text as Cloudflare's edge does, so pages get production's headers, statuses and compression, unknown URLs included. The Playwright tests live in `e2e/` and fail on any console error or CSP violation; `e2e/contrast.spec.ts` also runs axe's WCAG AA colour-contrast rule over every window, the menu bar, the dock and the open menu in every theme, since Lighthouse only sees the default one, and `src/styles.test.ts` checks every theme's colour tokens pair by pair, hover and pressed colours included, against the same AA ratios (3:1 for icons and marks); run `pnpm exec playwright install --only-shell chromium` once first. Lighthouse runs the mobile preset three times on the home page and the 404 page, against the budgets in `lighthouserc.json` (performance at least 0.95, accessibility, best practices and SEO all 1, LCP under 2.5 s, CLS under 0.1, TBT under 200 ms). The 404 is checked audit by audit for SEO instead, skipping the indexing check, since it is `noindex` on purpose (the end-to-end tests check that it is). It uses your installed Chrome and writes its reports to `.lighthouseci/`. CI runs both as their own jobs; the Lighthouse reports are uploaded as an artifact.

Renovate opens dependency updates weekly. TanStack packages are pinned exactly and move together.

## Layout

- `src/routes/` file-based routes: the home page, which sets `head()` only, and the Work pages, `work/index.tsx`, `work/$company/index.tsx` and `work/$company/$piece.tsx`. The root route renders `<Desktop>` (menu bar, dock, open windows) and the head for unknown URLs, or, for a Work page, the page alone.
- `src/components/` desktop chrome: `Desktop`, `MenuBar`, `Clock`, `Dock`, `Window`, `WindowManager` and `ShutDown`, plus `Backdrop`, which lazy-loads the current theme's desktop background (`CodeRain`, `Orbits`, `Film` or `Streaks`).
- `src/components/apps/` window contents, one component per app, registered in `apps/index.tsx`.
- `src/components/start/` each theme's Restart sequence, one module per theme: its shut down (`Down`) and its start screen (`Start`), registered in `start/index.tsx` with how long each screen's exit takes, and the pieces they share in `start/parts.tsx`. `ShutDown` runs the sequence: the chrome closes, then the theme's shut down and start screen play, and keeping the stage in `data-off` on `<html>` (`src/lib/power.ts`) lets the backdrops play their part. Each theme's boot back to the desktop is CSS, under "Shut Down" in `styles.css`.
  Every theme plays each part of Restart its own way, so a new theme needs all six:
  - its windows going, at shut down (`--window-down`, front to back by `--depth`);
  - its menu bar and dock going, at shut down (`[data-off] [data-shutdown]` in `styles.css`, overriding the shared fold);
  - its shut down screen (`Down`);
  - its start screen, and its exit (`Start`, `START_EXITS`);
  - its windows coming back, at boot (`--window-boot`, back to front by `--layer`);
  - its menu bar and dock coming back, at boot (`[data-booting] [data-shutdown]`).

  The shared fold and the flight into the dock are only fallbacks. Give each way out its own keyframes rather than playing the way back in with `reverse`: an animation that only changes direction doesn't play again at boot.

- `src/content/work/` the Work pages' write-ups, in MDX: a company's is named after it (`Nerd Street` is `nerd-street.mdx`, at `/work/nerd-street`), and a showcase piece's sits in a folder of the company's name (`nerd-street/localhost-app.mdx`, at `/work/nerd-street/localhost-app`). The companies, their roles and their showcases are in `site.ts`; a company without a write-up reads its roles' summaries and highlights instead, and every write-up needs an entry there (a test checks). Sections are `##`; `<Stats>` holds a row of `<Stat value="…" label="…" />`s, and `<Shot>` shows a screenshot (all in `src/components/work/mdx.tsx`, no import needed), the image imported at the top of the file. oxfmt skips `.mdx`, since it formats it as plain Markdown and mangles the JSX comments.
- `src/components/work/` the Work pages, shared by the pages on their own at `/work` and the Work window, which reads them like a browser: back, forward and home keys, the page's address, Open in a new tab, and a bookmarks bar with a folder per section (Career, Side Projects, Community) of its companies, and LinkedIn and GitHub, which open in a new tab. Each page is prerendered as `work.html`, `work/<company>.html` and `work/<company>/<piece>.html` (`vite.config.ts`), so Cloudflare serves them without a trailing slash. A path with nothing behind it is a 404 and opens File Not Found on the desktop.
- `src/lib/windows.ts` window ids, the windows open on first paint, and which URLs are pages. The desktop has one URL; windows are state in `WindowManager`, and any other URL but a Work page opens File Not Found.
- `src/lib/site.ts` all copy and project data, including the descriptions and headings of the home page and the 404, and the Travel player's channels; the player opens on one at random, out of those with footage. Its clips, videos and photos, play in a random order, dealt afresh each time the channel is tuned; a photo (`still: true`) holds the screen for five seconds of play. Footage moves through `assets/` in three steps: `assets/inbox/` holds it raw and unsorted, `assets/review/<channel>/` holds it sorted, named and trimmed (both ignored by git, since the originals carry GPS and may show what shouldn't be public), and `assets/travel/<channel>/` holds the masters Tom has approved, committed in LFS. `pnpm travel:approve`, from a terminal, plays each file under review that has no master yet, or has changed since, in Quick Look and asks; a yes copies its picture at full size, without sound or any metadata, into `assets/travel/` and records the master's SHA-256 in `scripts/travel.approved.json`. The pre-commit hook (installed by `pnpm install`) and CI refuse any master whose exact bytes aren't in it, and any file in `public/travel/` without an approved master. Each folder in `assets/travel/` is a channel; `pnpm travel` encodes from the masters alone, so it crops everything to the screen's 16:9, tone-maps HDR, strips sound and metadata, and writes the results to `public/travel/<channel>/` and their list to `src/lib/travel.gen.ts` (generated, never edited by hand), which the channel in `site.ts` reads its `clips` from by folder name. Run it again after any change to the folders, or leave `pnpm travel --watch` running beside `pnpm dev`: it encodes only what's new or changed and deletes what no longer has a master, and `--force` encodes everything again after a change to its settings. Each clip is named after its source file, and the player's strip shows that name, so rename the files under review to say what they show (`Hedge Maze.mov` becomes `hedge_maze.mov`, then `hedge_maze.mp4`: lowercase, with underscores). Trim them, and crop a portrait shot by hand if the middle isn't the part you want, before approving. To take a clip out, delete its master and run `pnpm travel` again; since the masters are full size, a change to the encode's settings needs only `pnpm travel --force`. The site serves `public/travel/` itself, in dev and in production; git keeps it and the masters in LFS (`git lfs install` once after cloning), and deploys build in GitHub Actions with only `public/travel/` pulled from LFS (`git lfs pull --include 'public/travel/**'`), so they get the files rather than their pointers without downloading the masters. CI checks out the pointers only, since no check plays a clip. A channel with no clips shows a test card; one marked `disabled: true` stays off the player, footage and all, until it's ready.
- `src/lib/seo.ts` the head tags a page sets: title, description, canonical URL and link preview.
- `src/lib/security-headers.ts` and `src/lib/content-security-policy.ts` the headers every response gets: `vite.config.ts` writes them into Cloudflare's `_headers` file for the static assets, and the Worker sets them on its own responses.
- `src/server.ts` the Worker (configured in `wrangler.jsonc`). Cloudflare serves every prerendered page and file first, so it only answers URLs with no file behind them: File Not Found with a 404, or a bare 404 for a missing `/assets/` file.
- `src/lib/theme.ts` the theme list (Orbital, the default, White Rabbit, Steamboat and OUTATIME) and the inline script that applies the theme before first paint: the one named by `?theme=` (an id or the label as a slug, like `?theme=white-rabbit`), for that visit only, else the saved one. `?start` opens the site on the start screen that Restart ends on; with `?theme=` it shows that theme's.
- `src/lib/terminal.ts` the Terminal app's commands; Terminal opens from the system menu, not the dock.
- `src/styles.css` design tokens per theme, and the retro desktop chrome utilities.
- `public/fonts/` self-hosted fonts.
- `public/icons/` each theme's menu mark, one folder per theme; see `public/icons/README.md`.
- `scripts/` `serve-prod.mjs`, which serves the production build as Cloudflare does; see `scripts/README.md`.

## Workflow

Until v1.0.0, commits go straight to `main`. From v1.0.0, every change lands on `main` through a pull request, squash merged, so each PR becomes one commit and its title becomes the commit message. The description says what changed and how it was verified. History stays linear: rebase on `main`, never merge it into a branch.

## Commits

Conventional Commits with a required scope: `type(scope): subject`. From v1.0.0, with squash merges, this applies to PR titles.

- Types: `feat`, `fix`, `refactor`, `style`, `perf`, `docs`, `chore`, `build`, `ci`, `test`.
- Scopes: `app`, `desktop`, `theme`, `content`, `deps`, `config`. A `docs` commit takes the scope of what it documents, e.g. `docs(theme)`, never `docs(docs)`.
- Subject imperative, lowercase, no trailing period. Keep it short: aim for 50 characters, 72 at most. Name what changed, not how or why (`add a seattle travel channel`, not `add a seattle travel channel with 17 clips from the waterfront`); details go in the body, if anywhere.
- Themes are homages: describe what a change looks like, never name the film, show or site behind it.
- No AI attribution trailers (`Co-Authored-By: Claude`, "Generated with"). `Co-Authored-By` is a human-collaborator convention; AI tooling is a tool like a linter, not an author. The README already says the site is built with Claude Code.

## Deploy

Production deploys only from tagged releases, which are being set up: Release Please opens a release PR from the Conventional Commits on `main`, and merging it tags the version and deploys it to Cloudflare Workers with `wrangler deploy`. Pushes to `main` alone don't deploy. Pages are static assets and the Worker only answers unknown URLs, so the site itself needs no environment variables.

See [CLAUDE.md](CLAUDE.md) for the conventions that apply to code and design.
