# exactmagic.net

See [README.md](README.md) for the commands and how apps are added.

## The logo

- Exact Magic's logo is the four-pointed sparkle. It is the favicon, the Home Screen icon and the mark in the header.
  Never use an app's icon for any of these.
- `scripts/draw-mark.mjs` is its only source. To change the logo, edit that script and run `npm run mark`, which writes
  `public/mark.png` and `public/apple-touch-icon.png`. Don't edit those images or redraw the sparkle in CSS or SVG.
