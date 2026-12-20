# Migration notes — legacy single-page site → Astro + Pages CMS

Date: 2026-12-05, updated 2026-12-13. Scaffold only — **nothing pushed to GitHub, live rockchip.dev untouched.**
Legacy source (read-only): `~/workspace/rockchipdotdev-site/` (md5 of `index.html`
unchanged: `806543633d5cd3a9fe7debd082bc6f46`).

## 1. What was extracted

`scripts/extract-from-legacy.py` reads the legacy `index.html` JS data arrays
(`CHIPS`, `DOCS_DB`, `SOLS`, `BLOG_POSTS`, `CASES`, `SOL_SLUGS`, `SOL_INDUS`) and
page titles from `URL-STRUCTURE.md`, and emits Markdown Content Collections.
Nothing was invented — a field missing in the source is omitted from the
frontmatter and listed under §3.

| Collection | Files | Source |
| --- | --- | --- |
| `src/content/chips/` | 22 | `CHIPS` + `DOCS_DB` spec rows (memory / video / display / I/O / ISP / package). `featured: true` only for RK3588, RK3566, RK3576. `status: in-production` for all 22; `lifecycle` keeps the legacy status string (e.g. “Mature — long-life” for RK3399/RK3288). |
| `src/content/docs/` | 22 | `DOCS_DB` — tagline, summary, full spec table, downloads, SDK/BSP text, DTS snippet, footnote, variants/apps/related where present. `datasheetUrl` = legacy `sourceUrl`. |
| `src/content/blog/` | 6 | `BLOG_POSTS` — sections, callout tables, code snippet, dates normalized to ISO (`2026-12-03`). |
| `src/content/cases/` | 5 | `CASES` — sections; `relatedSolutions` mapped through `SOL_SLUGS` to real slugs. |
| `src/content/solutions/` | 4 | `SOLS` + `SOL_SLUGS`/`SOL_INDUS` — I/O matrix and the `blockSvg` diagram data (memory/power + external I/O tables). |

Design tokens were carried over verbatim into `src/styles/global.css`
(shadcn/ui v4 new-york, zinc neutrals, primary `oklch(0.705 0.213 47.604)`,
28px grid on `body::before`, Inter + JetBrains Mono, max-width 1280px).
Nav labels preserved: Chips, Solutions, **Docs and Datasheets** (URL stays `/docs/`), Cases, Blog, Services.
Footer keeps the “not affiliated with Rockchip Electronics Co., Ltd.” disclaimer.

## 2. What is still sample / demo data

Carried over as-is from the legacy prototype — replace with real content before launch:

- **Blog**: all 6 posts are labelled sample articles in the legacy site (“replace with real articles before launch”). The `/blog/write/` demo editor was **not** migrated; publishing is now via Pages CMS. **2026-12-11: all 6 detail pages carry `noindex: true` in frontmatter and are excluded from the sitemap** (the `/blog/` index stays indexable); remove the flag per post once real content replaces it — new posts default to indexable.
- **Cases**: figures are layout samples (legacy note preserved on `/cases/`). **2026-12-11: all 5 case detail pages likewise carry `noindex: true` and are excluded from the sitemap** (the `/cases/` index stays indexable). Note this only takes effect once the Astro build is deployed; the live legacy site still serves these 11 pages as indexable.
- **ODM delivery figures** on home + `/services/` (72h schematic review, 15-day prototyping, 10+ years, ISO 9001) are sample values — legacy note preserved.
- **Docs downloads**: 58 of the download entries have **no URL** in the legacy source — they are sample/gated entries and are rendered as text, not links (see §3). Only the entries that had a `url` in the source (mostly the “official product page / documentation index” first entry per chip) render as real links. Gated TRM/SDK packs are marked “Gated engineering pack: request via FAE”.
- **Services brief form** (`/services/#brief`): placeholder only — on submit it shows a note that it is not wired to an inbox. Wire it to the CRM / company inbox before launch.
- **SoC selector** on the home page: simplified recommendation rules (8K → RK3588; cost/industrial → RK3566; otherwise RK3576). The legacy selector had the same default (RK3576).
- **SEO blueprint section** (“WordPress Build + SEO Blueprint”) from the legacy home page was **not** carried over — it describes a WordPress plan that no longer applies.

## 3. Gaps found in the source (from `scripts/extraction-report.json`)

- **Process node unknown for 11 chips** (field omitted, do not guess): RK3326, RK3562, RK3528, RK3506, RV1126B, RV1109, RV1106, RV1106B, RV1103, RV1103B, RK1808. The legacy source literally says “— verify with datasheet”.
- **No ISP row in the legacy spec table for RK3566 / RK3568** (field omitted). RK3308 has no ISP by design (audio SoC — `audio` field instead).
- **58 docs download entries have no URL** (see §2).
- **3 blog posts have no featured image** in the source: `rk3576-selection-guide`, `porting-linux-6-1-device-tree-rk3588`, `rv1126b-ai-vision-explained`.
- Chip spec rows use different labels per chip in the legacy data (`Interfaces` on RK3566, `Industrial Buses` on RK3568 instead of `High-Speed I/O`); the extractor maps them to the same `io` field.

## 4. Build verification (2026-12-05)

- `npm install` + `npm run build` → **exit 0, 66 pages built** (`dist/`, 2.1 MB total incl. 3 images; pages 12–52 KB vs ~340 KB legacy files).
- Route check: `dist/` contains exactly the 66 legacy URLs **except** `/blog/write/` (intentionally excluded). Compared against the legacy `sitemap.xml`: **0 missing, 0 extra**.
- Sitemap: `@astrojs/sitemap` emits `sitemap-index.xml` + `sitemap-0.xml` (originally 66 entries, no `/blog/write/`; **55 entries since the 2026-12-11 noindex change** — the 11 sample blog/case detail pages are out, re-verified in `dist/` on 2026-12-13, along with `noindex` meta on all 11 built pages and the 3 webp images present in both `public/assets/` and `dist/assets/`). `public/robots.txt` was updated to point at `sitemap-index.xml` (the legacy `sitemap.xml` URL no longer exists in this build).
- `/chips/rk3588/`: title, CPU/GPU/NPU/memory/video/display/I/O/ISP/package table and link to `/docs/rk3588/` verified in built HTML.
- `/docs/rk3588/`: title, spec table, “Official Datasheet — RK3588 ↗” button linking to the real Rockchip PDF (`https://www.rock-chips.com/uploads/pdf/2022.8.26/191/RK3588%20Brief%20Datasheet.pdf`), download list and `rk3588-carrier.dts` snippet verified.
- Link check: 71 internal `href`/`src` references across `dist/` — **0 missing targets**; 0 occurrences of `undefined` in built HTML (the legacy bug class that produced `undefinedrk3588/` links cannot occur: routes are generated from frontmatter slugs).
- Home page renders hero, SoC selector, featured trio, full 22-chip catalog, comparison table, solutions, cases, docs list, blog list, FAQ.

## 5. How to run locally / deploy

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # dist/
npm run preview
```

Deploy (when ready) — **order matters, do the Cloudflare step first**:
1. In Cloudflare Workers build settings for rockchip.dev, set build command
   `npm run build`, output directory `dist`, Node 22. (Pushing the Astro
   source before this is set would not compile and would mix with the old
   static files.)
2. Copy this project into `igaoger/rockchipdotdev` on `main` and push.
3. Delete the old legacy static HTML files (67 pages) from the repo so they
   do not shadow the Astro output. The 3 webp images need no manual upload —
   they live in `public/assets/` and the build carries them into `dist/`.
4. Verify live: home, a chip page, `/blog/` + one blog detail (should show
   `noindex`), and `sitemap-index.xml` (55 entries).

No adapter, no Worker code, no environment variables. This scaffold was
**not** deployed or pushed.

## 6. Remaining decision / user action

**CMS decision is made: Pages CMS (sole CMS).** The one remaining user step is
in the Pages CMS hosted app — no code or deployment change is needed:

1. Open <https://app.pagescms.org>, sign in with GitHub.
2. Connect repository `igaoger/rockchipdotdev` (branch `main`) and authorize it.
3. Open the repo in Pages CMS — it reads `.pages.yml` from the repo root and
   validates it. If it reports a problem with `filename: "{primary}.md"` /
   `view.primary: slug`, the safe fallback is to delete those two lines:
   existing files keep their names, and new files just get a dated default
   name (the site still builds, because slugs come from frontmatter).

No OAuth App, no proxy/worker, no secrets, no adapter are required for Pages CMS.

> Future alternative (one line, not built): Decap CMS could be added later if a
> multi-editor PR/approval workflow is ever needed — it would need a GitHub
> OAuth App + OAuth proxy and its own `public/admin/config.yml`; it is not in
> this scaffold by design.
