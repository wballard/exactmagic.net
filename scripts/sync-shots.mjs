#!/usr/bin/env node
// Refreshes InfiniteDice's screenshots and icon from the app's own repository, the one place they are made.
//
// The site keeps its own copies under src/assets/infinitedice (GitHub's builders can't see a sibling checkout), and
// this brings each one up to date from the newest ../InfiniteDice/marketing/<version>/<device>/raw that has it. A
// shot is matched by its scene, the name after the number, so the app reordering its shot list moves nothing here,
// and a version that skipped a device leaves that device's shots as the last version made them.
//
//   npm run shots                       # from ../InfiniteDice
//   npm run shots -- /path/to/InfiniteDice

import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, readdirSync, renameSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const site = resolve(fileURLToPath(import.meta.url), '../..');
const app = resolve(process.argv[2] ?? join(site, '../InfiniteDice'));
const assets = join(site, 'src/assets/infinitedice');
const marketing = join(app, 'marketing');

const fail = (message) => {
  console.error(`✗ ${message}`);
  process.exit(1);
};

if (!existsSync(marketing)) fail(`No marketing folder in ${app}.`);

const dirs = (path) => readdirSync(path).filter((name) => statSync(join(path, name)).isDirectory());
const scene = (file) => file.replace(/^\d+-/, '');
const versions = dirs(marketing)
  .filter((name) => /^\d+(\.\d+)*$/.test(name))
  .sort((a, b) => b.localeCompare(a, undefined, { numeric: true }));
if (!versions.length) fail(`No versioned shots in ${marketing}.`);

/** The newest raw capture of a scene on a device, with the version it came from. */
const newest = (device, wanted) => {
  for (const version of versions) {
    const raw = join(marketing, version, device, 'raw');
    const match = existsSync(raw) && readdirSync(raw).find((f) => f.endsWith('.png') && scene(f) === wanted);
    if (match) return { path: join(raw, match), version };
  }
};

const from = new Map();
const missing = [];

for (const device of dirs(assets)) {
  for (const kept of readdirSync(join(assets, device)).filter((f) => f.endsWith('.png'))) {
    const found = newest(device, scene(kept));
    if (!found) {
      missing.push(`${device}/${kept}`);
      continue;
    }
    copyFileSync(found.path, join(assets, device, kept));
    from.set(found.version, [...(from.get(found.version) ?? []), `${device}/${scene(kept)}`]);
  }
}

// The icon is two layers in the app; the site shows them flattened, as the Home Screen does.
const layers = join(app, 'InfiniteDice/AppIcon.icon/Assets');
execFileSync('magick', [join(layers, 'backdrop.png'), join(layers, 'die.png'), '-gravity', 'center', '-composite', join(assets, 'icon.tmp.png')]);
renameSync(join(assets, 'icon.tmp.png'), join(assets, 'icon.png'));

for (const [version, shots] of from) console.log(`✓ ${version}: ${shots.length} shots${version === versions[0] ? '' : ` (${shots.join(', ')})`}`);
console.log('✓ the icon');
if (missing.length) fail(`No version has a scene for: ${missing.join(', ')}. Rename or replace them in src/data/apps.ts.`);
