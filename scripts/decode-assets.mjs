// Binary assets (webp) are stored base64-encoded so the repo can be pushed
// through text-only tooling. Run before `astro build` (see Workers Builds
// build command); decodes into public/assets/ which Astro copies to dist/.
import { mkdirSync, readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = join(root, 'scripts', 'assets');
const outDir = join(root, 'public', 'assets');
const publicDir = join(root, 'public');
mkdirSync(outDir, { recursive: true });
for (const name of readdirSync(srcDir)) {
  if (!name.endsWith('.b64')) continue;
  // AI images removed 2026-12-20: site carries no AI imagery.
  if (['hero-board.webp.b64', 'industrial.webp.b64', 'aiot.webp.b64'].includes(name)) continue;
  const data = Buffer.from(readFileSync(join(srcDir, name), 'utf8'), 'base64');
  const target = name.startsWith('favicon.') ? join(publicDir, name.slice(0, -4)) : join(outDir, name.slice(0, -4));
  writeFileSync(target, data);
  console.log('decoded', name.slice(0, -4), data.length, 'bytes');
}
