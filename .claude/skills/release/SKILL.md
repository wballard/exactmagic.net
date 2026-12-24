---
name: release
description: Bring exactmagic.net up to date with the latest release of every app it shows — new screenshots and icon, App Store availability, and copy that changed in the app's own App Store text. Use when the user says "release", "sync the site", "update the site for the new version", "is the site up to date", "the app is live", or after an app ships or regenerates its marketing shots.
---

# Release

exactmagic.net shows each app in `src/data/apps.ts`. Each app's own repository is the source of truth for its
screenshots, icon and App Store text; this site keeps committed copies, because GitHub's builders can't see those
repositories. This skill brings the copies up to date and publishes.

Run every step for every app in `apps.ts`. Where each one's repository is, and how its icon is made, is listed in
`sources` at the top of `scripts/sync-shots.mjs`: today InfiniteDice in `../InfiniteDice` and Multiple Exposure in
`../MultipleExposure`. A new app gets an entry there and a folder `src/assets/<slug>/<device>/` holding a file for
each scene it uses.

## 1. Screenshots and icon

```sh
npm run shots
```

For every app, this copies every shot the site uses from the newest `<repo>/marketing/<version>/<device>/raw/`,
matched by scene name, encodes any recordings, and rebuilds `icon.png` from the app's icon. `npm run shots -- <slug>`
does just one app. If it names a scene it can't find, the app renamed or dropped it: pick the closest scene in that
marketing folder, rename the file under `src/assets/<slug>/<device>/` and its import in `apps.ts`, and run it again.
Look at any shot that changed before keeping it.

## 2. Is it on the App Store yet?

```sh
curl -s "https://itunes.apple.com/lookup?id=<appStoreId>"
```

`resultCount` of 1 means the app is live: set `available: true` for it in `apps.ts`, and the site swaps “Coming soon”
for a Download button. While it's 0, leave `available: false`.

## 3. Copy

Read the app's App Store text (InfiniteDice keeps it in `.claude/skills/app-store-release/copy.md`; for an app with
none, ask the session working in that repository) and compare it with the app's entry in `apps.ts`:

- **Subtitle, Promotional Text and the Description's sections** feed `subtitle`, `summary`, `features` and `tiles`.
  The site's headlines are its own and shorter, so don't copy text across; carry over what's *new* — a feature, a
  platform, a die type — in the site's voice.
- **Platforms**: a platform added or dropped there is added or dropped in `platforms` and `everywhere`, which an app
  on one device leaves out.
- **What's New**: anything a player would ask about deserves an `faq` entry.

If the app now collects or sends any data, or asks for a new permission — new entitlements, a usage description, a
server, analytics — stop and tell the user: the privacy policy in `src/pages/privacy.astro`, which has a section for
each app, must change first, and they decide what it says.

## 4. Check and publish

```sh
npm run build
```

Look at the changed pages in `npm run preview`. Then commit with the `commit` skill and push `main`: the Deploy
workflow publishes to exactmagic.net. Confirm the run with `gh run watch`.
