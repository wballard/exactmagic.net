import type { ImageMetadata } from 'astro';

/** One look a die can wear, pictured on its d20. */
export interface Style {
  name: string;
  image: ImageMetadata;
}

export interface StyleGroup {
  name: string;
  /** Whether these styles come with the app's subscription. */
  premium: boolean;
  styles: readonly Style[];
}

type Wheel = { name: string; styles: { id: string; name: string }[] }[];

// The app writes its own wheel, and `npm run shots` brings it here with a portrait of every style on it.
const wheels = import.meta.glob<Wheel>('../assets/*/styles/styles.json', { eager: true, import: 'default' });
const sets = import.meta.glob<ImageMetadata>('../assets/*/sets/*.webp', { eager: true, import: 'default' });
const portraits = import.meta.glob<ImageMetadata>('../assets/*/styles/*.webp', { eager: true, import: 'default' });

/** The one group that's free, by the app's own rule: every other, now and later, is premium. */
const free = 'Signature';

/** An app's styles, grouped, named and ordered as the app itself has them. */
export const styleGroups = (slug: string): readonly StyleGroup[] => {
  const folder = `../assets/${slug}/styles`;
  return wheels[`${folder}/styles.json`].map((group) => ({
    name: group.name,
    premium: group.name !== free,
    styles: group.styles.map(({ id, name }) => {
      const image = portraits[`${folder}/${id}.webp`];
      if (!image) throw new Error(`No portrait of ${name} in ${folder}: run npm run shots.`);
      return { name, image };
    }),
  }));
};

/** A whole set of dice in every style, rolled in the app, in the wheel's order. */
export const styleSets = (slug: string) =>
  wheels[`../assets/${slug}/styles/styles.json`].flatMap((group) =>
    group.styles.map(({ id, name }) => {
      const image = sets[`../assets/${slug}/sets/${id}.webp`];
      if (!image) throw new Error(`No picture of a full set in ${name}: run npm run shots.`);
      return { image, device: 'iphone' as const, alt: `A full set of dice in ${name}, rolled and totalled.`, caption: name };
    }),
  );
