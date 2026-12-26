#!/usr/bin/env node
// Refreshes every app's screenshots, recordings and icon from the app's own repository, the one place they're made.
//
// The site keeps its own copies under src/assets/<slug> (GitHub's builders can't see a sibling checkout), and this
// brings each one up to date from the newest <repo>/marketing/<version>/<device>/raw that has it. A shot is matched by
// its scene, the name after the number, so the app reordering its shot list moves nothing here, and a version that
// skipped a device leaves that device's shots as the last version made them.
//
// Stills only the site shows, never the App Store, come from <device>/website the same way.
//
// An app that has styles draws a portrait of each into marketing/<version>/styles, listed in order in styles.json:
// they're kept small, as src/assets/<slug>/styles/<id>.webp, beside that list. A whole set in each style, iphone/website's
// set-<id>.png, is kept the same way as src/assets/<slug>/sets/<id>.webp.
//
// Recordings, marketing/<version>/<device>/video/<name>.mov, are encoded for the web into
// public/video/<slug>/<device>-<name>.av1.mp4 (small, for current browsers) and .mp4 (H.264, for the rest).
// Only the recordings src/data/apps.ts names are taken.
// A still kept as src/assets/<slug>/<device>/<name>.png, with no scene of that name, is the recording's own last frame.
//
//   npm run shots                       # every app, from the sibling checkouts below
//   npm run shots -- infinitedice       # just the apps named

import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, statSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const site = resolve(fileURLToPath(import.meta.url), '../..');
const catalog = readFileSync(join(site, 'src/data/apps.ts'), 'utf8');
const sibling = (name) => join(site, '..', name);

/** Where each app in src/data/apps.ts comes from, by its slug: its repository, and the icon as the Home Screen shows
 *  it, given as the magick arguments that make it from the app's own files. */
const sources = {
  infinitedice: {
    repo: sibling('InfiniteDice'),
    icon: (repo) => {
      const layers = join(repo, 'InfiniteDice/AppIcon.icon/Assets');
      return [join(layers, 'backdrop.png'), join(layers, 'die.png'), '-gravity', 'center', '-composite'];
    },
  },
  'multiple-exposure': {
    repo: sibling('MultipleExposure'),
    icon: (repo) => [join(repo, 'MultipleExposureShared/Assets.xcassets/AppIcon.appiconset/Icon.png')],
  },
};

const encodings = [
  ['av1.mp4', ['-c:v', 'libsvtav1', '-preset', '6', '-crf', '38', '-svtav1-params', 'tune=0']],
  ['mp4', ['-c:v', 'libx264', '-preset', 'slow', '-crf', '26', '-profile:v', 'high']],
];

const dirs = (path) => readdirSync(path).filter((name) => statSync(join(path, name)).isDirectory());
const scene = (file) => file.replace(/^\d+-/, '');

/** Writes the frame a recording ends on: each of the last quarter second's over the one before. */
const lastFrame = (movie, still) =>
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-sseof', '-0.25', '-i', movie, '-update', '1',
    '-map_metadata', '-1', '-fflags', '+bitexact', still]);

class Missing extends Error {}

/** Brings an app's styles up to date from the newest version that drew them: every portrait, and the wheel they're on. */
const syncStyles = async (slug, marketing, versions) => {
  const version = versions.find((name) => existsSync(join(marketing, name, 'styles/styles.json')));
  if (!version) return;
  const drawn = join(marketing, version, 'styles');
  const kept = join(site, 'src/assets', slug, 'styles');
  const wheel = JSON.parse(readFileSync(join(drawn, 'styles.json'), 'utf8'));
  const ids = wheel.flatMap(({ styles }) => styles.map(({ id }) => id));
  // afresh, so a style the app dropped or renamed leaves no portrait behind
  rmSync(kept, { recursive: true, force: true });
  mkdirSync(kept, { recursive: true });
  await Promise.all(ids.map((id) =>
    sharp(join(drawn, `${id}.png`)).trim().resize(560, 560, { fit: 'inside' }).webp({ quality: 90 }).toFile(join(kept, `${id}.webp`))));
  copyFileSync(join(drawn, 'styles.json'), join(kept, 'styles.json'));

  const taken = join(marketing, version, 'iphone/website');
  const rolled = existsSync(taken) ? readdirSync(taken).filter((file) => /^\d+-set-\w+\.png$/.test(file)) : [];
  if (rolled.length) {
    const sets = join(site, 'src/assets', slug, 'sets');
    rmSync(sets, { recursive: true, force: true });
    mkdirSync(sets, { recursive: true });
    await Promise.all(rolled.map((file) =>
      sharp(join(taken, file)).resize({ width: 900 }).webp({ quality: 88 }).toFile(join(sets, `${file.match(/-set-(\w+)\.png$/)[1]}.webp`))));
    console.log(`✓ ${slug} ${version}: ${rolled.length} full sets`);
  }
  console.log(`✓ ${slug} ${version}: ${ids.length} styles`);
};

const sync = async (slug, { repo, icon }) => {
  const assets = join(site, 'src/assets', slug);
  const marketing = join(repo, 'marketing');
  if (!existsSync(marketing)) throw new Missing(`No marketing folder in ${repo}.`);

  const versions = dirs(marketing)
    .filter((name) => /^\d+(\.\d+)*$/.test(name))
    .sort((a, b) => b.localeCompare(a, undefined, { numeric: true }));
  if (!versions.length) throw new Missing(`No versioned shots in ${marketing}.`);

  /** The newest raw capture of a scene on a device, with the version it came from. A renumbered shot list can leave
   *  an older capture of the same scene beside the new one, so within a version the latest file wins. */
  const newest = (device, wanted) => {
    for (const version of versions) {
      const latest = ['raw', 'website']
        .map((folder) => join(marketing, version, device, folder))
        .filter(existsSync)
        .flatMap((folder) => readdirSync(folder).map((f) => join(folder, f)))
        .filter((path) => path.endsWith('.png') && scene(basename(path)) === wanted)
        .sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs)[0];
      if (latest) return { path: latest, version };
    }
  };

  /** The newest take of each recording, by the name the site gives it. */
  const takes = new Map();
  for (const version of [...versions].reverse()) {
    for (const device of dirs(join(marketing, version))) {
      const folder = join(marketing, version, device, 'video');
      if (!existsSync(folder)) continue;
      for (const file of readdirSync(folder).filter((f) => /\.(mov|mp4)$/i.test(f))) {
        takes.set(`${device}-${file.replace(/\.\w+$/, '')}`, { path: join(folder, file), version, device });
      }
    }
  }

  const from = new Map();
  const missing = [];
  for (const device of dirs(assets)) {
    for (const kept of readdirSync(join(assets, device)).filter((f) => f.endsWith('.png'))) {
      const still = join(assets, device, kept);
      const shot = newest(device, scene(kept));
      const found = shot ?? takes.get(`${device}-${kept.replace(/\.png$/, '')}`);
      if (!found) {
        missing.push(`${device}/${kept}`);
        continue;
      }
      if (shot) copyFileSync(shot.path, still);
      else lastFrame(found.path, still);
      from.set(found.version, [...(from.get(found.version) ?? []), `${device}/${scene(kept)}`]);
    }
  }
  for (const [version, shots] of from) {
    console.log(`✓ ${slug} ${version}: ${shots.length} shots${version === versions[0] ? '' : ` (${shots.join(', ')})`}`);
  }

  // Recordings: each encoded twice, and only when it's newer than what's already here.
  const movies = join(site, 'public/video', slug);
  for (const [name, take] of takes) {
    if (!catalog.includes(`'${slug}/${name}'`)) continue;
    mkdirSync(movies, { recursive: true });
    const width = take.device === 'iphone' || take.device === 'watch' ? 720 : 1440;
    for (const [extension, codec] of encodings) {
      const out = join(movies, `${name}.${extension}`);
      if (existsSync(out) && statSync(out).mtimeMs > statSync(take.path).mtimeMs) continue;
      execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', take.path, '-an', '-vf', `scale=${width}:-2,fps=60`,
        ...codec, '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], { env: { ...process.env, SVT_LOG: '1' } });
    }
    console.log(`✓ ${slug} ${take.version}: ${name} recording`);
  }

  await syncStyles(slug, marketing, versions);

  // Stripped of its timestamps, so an unchanged icon comes out byte for byte the same and git sees no change.
  const temporary = join(assets, 'icon.tmp.png');
  execFileSync('magick', [...icon(repo), '-strip', '-define', 'png:exclude-chunks=date,time', temporary]);
  renameSync(temporary, join(assets, 'icon.png'));
  console.log(`✓ ${slug}: the icon`);

  if (missing.length) {
    throw new Missing(`${slug}: no version has a scene for ${missing.join(', ')}. Rename or replace them in src/data/apps.ts.`);
  }
};

const named = process.argv.slice(2);
const unknown = named.filter((slug) => !(slug in sources));
if (unknown.length) {
  console.error(`✗ No source for ${unknown.join(', ')}. Add it to the sources in scripts/sync-shots.mjs.`);
  process.exit(1);
}

let failed = false;
for (const [slug, source] of Object.entries(sources)) {
  if (named.length && !named.includes(slug)) continue;
  try {
    await sync(slug, source);
  } catch (error) {
    if (!(error instanceof Missing)) throw error;
    console.error(`✗ ${error.message}`);
    failed = true;
  }
}
process.exit(failed ? 1 : 0);
