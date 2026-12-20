// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Pure static output — no adapter. The site builds to dist/ as plain HTML
// and is deployed as static files (Cloudflare Workers Static Assets /
// Pages) straight from GitHub. Pages CMS (app.pagescms.org) edits the
// Markdown files in this repo; nothing server-side is required.
// Sample case detail pages (placeholder figures, not yet replaced with real
// projects). Their frontmatter carries `noindex: true`; keep them out of
// the sitemap too. Blog posts are real content since 2026-12-19 and stay
// indexable. Index pages (/blog/, /cases/) stay indexable.
const SAMPLE_PAGES = [
  '/cases/industrial-gateway-hmi-rk3566/',
  '/cases/linux-6-1-dts-porting-rk3566-rk3568/',
  '/cases/multi-camera-edge-ai-box-rk3588/',
  '/cases/rk3576-vs-rk3588-bom-cost/',
  '/cases/wide-temp-carrier-board-design/',
];

export default defineConfig({
  site: 'https://rockchip.dev',
  output: 'static',
  trailingSlash: 'always',
  integrations: [
    sitemap({
      // /blog/write/ was a demo editor in the legacy site and is
      // intentionally NOT migrated, so it must never appear in the sitemap.
      filter: (page) =>
        !page.endsWith('/blog/write/') &&
        !SAMPLE_PAGES.some((path) => page.endsWith(path)),
    }),
  ],
});
