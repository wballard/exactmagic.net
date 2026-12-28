# exactmagic.net

The home of Exact Magic's apps: a marketing page for each, support and the privacy policy. Built with
[Astro](https://astro.build) as a static site and published to [exactmagic.net](https://exactmagic.net) by GitHub Pages
on every push to `main`.

```sh
npm install
npm run dev       # http://localhost:4321
npm run build     # into dist/
npm run shots     # refresh every app's screenshots and icon from its own repository
npm run mark      # redraw Exact Magic's mark: the favicon, Home Screen icon and header
```

Every app is one entry in [`src/data/apps.ts`](src/data/apps.ts): its copy, screenshots, FAQ and App Store id. Set
`available: true` when it ships. The shared `release` skill (`~/.claude/skills/release/marketing.md`) brings the
site up to date with an app's latest release.
