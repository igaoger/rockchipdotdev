# rockchip.dev — Astro rebuild

English B2B site for a Shenzhen Rockchip ODM / solution company: 22-chip catalog,
datasheets & docs, industry solutions, case studies, blog and ODM services.

This is a **pure static site** (Astro, `output: 'static'`, no adapter, no server
code). It builds to plain HTML in `dist/` and deploys exactly like the current
site — static files synced from GitHub to Cloudflare Workers.

> **Status: local scaffold only.** Nothing has been pushed to GitHub and the
> live rockchip.dev is untouched. See [MIGRATION-NOTES.md](./MIGRATION-NOTES.md)
> for what was extracted, what is still sample data, and the remaining steps.

## Editing content — Pages CMS (confirmed)

Pages CMS is the CMS for this site. No install, no OAuth app, no deployment change.

1. Open <https://app.pagescms.org> and sign in with GitHub.
2. Connect repository **`igaoger/rockchipdotdev`** (branch `main`).
3. The repo-root [`.pages.yml`](./.pages.yml) defines the 5 editable collections
   (chips, docs, blog, cases, solutions) and the media folder (`public/assets/`).
4. Edit in the browser and save — every save is a Git commit on `main`, and
   Cloudflare Workers redeploys from GitHub as it does today.

Editors can also edit the Markdown files in `src/content/` directly; the
frontmatter fields are defined in [`src/content.config.ts`](./src/content.config.ts)
and must stay in sync with `.pages.yml`.

## Local development

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # static output in dist/ (66 pages)
npm run preview  # preview the production build
```

Node >= 22 required (`engines` in package.json). No other services needed.

## Project structure

```text
.pages.yml                  # Pages CMS config (sole CMS)
public/
  assets/                   # aiot.webp, hero-board.webp, industrial.webp
  robots.txt                # Sitemap: https://rockchip.dev/sitemap-index.xml
scripts/
  extract-from-legacy.py    # re-extracts content from the legacy single-page site
  extraction-report.json    # counts + gaps from the last extraction run
src/
  content.config.ts         # Zod schemas for the 5 Content Collections
  content/
    chips/      22 × .md    # RK3588, RK3576, RK3566, … (slug = rk3588 …)
    docs/       22 × .md    # one doc page per chip
    blog/        6 × .md
    cases/       5 × .md
    solutions/   4 × .md
  layouts/Base.astro        # header, nav, footer, SEO, JSON-LD
  components/ChipCard.astro
  pages/
    index.astro             # / — hero, SoC selector, matrix, comparison, …
    chips/index.astro       # /chips/
    chips/[slug].astro      # /chips/<slug>/
    docs/index.astro        # /docs/
    docs/[slug].astro       # /docs/<slug>/
    solutions/index.astro + solutions/[slug].astro
    cases/index.astro + cases/[slug].astro
    blog/index.astro + blog/[slug].astro
    services/index.astro    # /services/ (incl. project-brief form)
  styles/global.css         # legacy design tokens (shadcn new-york, zinc, orange primary)
```

## Routes (66)

Same URLs as the legacy site, with trailing slashes: `/`, `/chips/` + 22 chip
pages, `/docs/` + 22 doc pages, `/solutions/` + 4, `/cases/` + 5, `/blog/` + 6,
`/services/`. The legacy `/blog/write/` demo editor is intentionally **not**
migrated and is excluded from the sitemap.

## Deploying (when ready)

This repo is a scaffold — do not deploy until the content gaps in
MIGRATION-NOTES.md are reviewed. When ready, the intended path is:

1. Copy this project into the `igaoger/rockchipdotdev` repo (replacing the
   legacy generated HTML), commit to `main`.
2. Cloudflare Workers (already synced from GitHub) builds with `npm install &&
   npm run build` and serves `dist/` as static assets — same as today, no
   adapter, no Worker code change.
3. Verify `https://rockchip.dev/chips/rk3588/`, `/docs/rk3588/`, `/sitemap-index.xml`.

## Re-extracting from the legacy site

If the legacy files in `~/workspace/rockchipdotdev-site/` change, re-run:

```sh
python3 scripts/extract-from-legacy.py
```

It reads (never writes) the legacy `index.html` + `URL-STRUCTURE.md` and
regenerates `src/content/`. Requires `node` (to evaluate the legacy JS data
arrays) and Python 3. See the script header for details.
