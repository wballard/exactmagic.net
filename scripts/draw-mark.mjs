/** Draws Exact Magic's mark, a small sparkle, as the images the site uses: `npm run mark`. */
import sharp from 'sharp';

const colors = ['#3fb6d9', '#7c5cff', '#c04fd8', '#ff8a3d'].map((hex) =>
  [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16)),
);
const startAngle = 210;
const sparkle = '50,0 61,39 100,50 61,61 50,100 39,61 0,50 39,39';

/** The colors swept clockwise around the center from the start angle, and back to the first. */
const sweep = (size) => {
  const pixels = Buffer.alloc(size * size * 3);
  const center = (size - 1) / 2;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const angle = (Math.atan2(x - center, center - y) * 180) / Math.PI;
      const turn = (((angle - startAngle) % 360) + 360) % 360;
      const position = (turn / 360) * colors.length;
      const index = Math.floor(position);
      const [from, to] = [colors[index % colors.length], colors[(index + 1) % colors.length]];
      from.forEach((channel, i) => {
        pixels[(y * size + x) * 3 + i] = Math.round(channel + (to[i] - channel) * (position - index));
      });
    }
  }
  return sharp(pixels, { raw: { width: size, height: size, channels: 3 } });
};

const mark = (size) => {
  const shape = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 100 100"><polygon points="${sparkle}"/></svg>`;
  return sweep(size)
    .ensureAlpha()
    .composite([{ input: Buffer.from(shape), blend: 'dest-in' }])
    .png()
    .toBuffer();
};

const publish = (image, name) => image.png({ compressionLevel: 9 }).toFile(`public/${name}`);

await publish(sharp(await mark(192)), 'mark.png');

// A Home Screen icon can't be transparent, so there the mark sits on black.
await publish(
  sharp({ create: { width: 180, height: 180, channels: 3, background: '#000000' } }).composite([
    { input: await mark(132) },
  ]),
  'apple-touch-icon.png',
);
