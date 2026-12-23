#!/usr/bin/env node
// Refreshes InfiniteDice's screenshots and icon from the app's own repository, the one place they are made.
//
// The site keeps its own copies under src/assets/infinitedice (GitHub's builders can't see a sibling checkout), and
// this brings each one up to date from the newest ../InfiniteDice/marketing/<version>/<device>/raw. A shot is
// matched by its scene, the name after the number, so the app reordering its shot list moves nothing here.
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
const version = dirs(marketing)
  .filter((name) => /^\d+(\.\d+)*$/.test(name))
  .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
  .at(-1);
if (!version) fail(`No versioned shots in ${marketing}.`);

const source = join(marketing, version);
let updated = 0;
const missing = [];

for (const device of dirs(assets)) {
  const raw = join(source, device, 'raw');
  const offered = existsSync(raw) ? readdirSync(raw).filter((f) => f.endsWith('.png')) : [];
  for (const kept of readdirSync(assets + '/' + device).filter((f) => f.endsWith('.png'))) {
    const match = offered.find((f) => scene(f) === scene(kept));
    if (!match) {
      missing.push(`${device}/${kept}`);
      continue;
    }
    copyFileSync(join(raw, match), join(assets, device, kept));
    updated++;
  }
}

// The icon is two layers in the app; the site shows them flattened, as the Home Screen does.
const layers = join(app, 'InfiniteDice/AppIcon.icon/Assets');
execFileSync('magick', [join(layers, 'backdrop.png'), join(layers, 'die.png'), '-gravity', 'center', '-composite', join(assets, 'icon.tmp.png')]);
renameSync(join(assets, 'icon.tmp.png'), join(assets, 'icon.png'));

console.log(`✓ ${updated} shots and the icon from InfiniteDice ${version}.`);
if (missing.length) fail(`No scene in ${version} for: ${missing.join(', ')}. Rename or replace them in src/data/apps.ts.`);
