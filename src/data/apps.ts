import type { ImageMetadata } from 'astro';

import icon from '../assets/infinitedice/icon.png';
import natural20 from '../assets/infinitedice/iphone/01-natural-20.png';
import handful from '../assets/infinitedice/iphone/02-handful.png';
import precious from '../assets/infinitedice/iphone/03-precious.png';
import tray from '../assets/infinitedice/iphone/06-tray.png';
import turntable from '../assets/infinitedice/iphone/09-turntable.png';
import coin from '../assets/infinitedice/iphone/12-coin.png';
import fate from '../assets/infinitedice/iphone/13-fate.png';
import percentile from '../assets/infinitedice/iphone/14-percentile.png';
import ipadTogether from '../assets/infinitedice/ipad/14-together.png';
import macDesktop from '../assets/infinitedice/mac/04-desktop.png';
import tvTable from '../assets/infinitedice/tv/06-tv-table.png';
import watchHandful from '../assets/infinitedice/watch/03-watch-handful.png';

export type Device = 'iphone' | 'ipad' | 'mac' | 'tv' | 'watch';

export interface Shot {
  image: ImageMetadata;
  device: Device;
  alt: string;
  /** A looping recording that plays over the image once it's in view, named as `npm run shots` writes it under
   *  public/video. Until that file exists the image stands alone. */
  video?: string;
}

export interface Feature {
  eyebrow: string;
  title: string;
  body: string;
  shot: Shot;
}

export interface Tile {
  /** A glyph from the Glyph component. */
  glyph: string;
  title: string;
  body: string;
}

export interface Question {
  q: string;
  a: string;
}

export interface App {
  slug: string;
  name: string;
  subtitle: string;
  summary: string;
  icon: ImageMetadata;
  /** The App Store's numeric id. */
  appStoreId: string;
  /** Whether the app is out. Until it is, its pages say it's coming soon instead of linking to the store. */
  available: boolean;
  platforms: readonly string[];
  /** Two colors drawn from the icon, for the headline and the glow behind the hero. */
  palette: readonly [string, string];
  hero: readonly Shot[];
  features: readonly Feature[];
  tiles: readonly Tile[];
  everywhere: readonly (Shot & { title: string; body: string })[];
  gallery: readonly Shot[];
  faq: readonly Question[];
}

export const appStoreUrl = (app: App) =>
  app.available ? `https://apps.apple.com/app/id${app.appStoreId}` : undefined;

export const apps: readonly App[] = [
  {
    slug: 'infinitedice',
    name: 'InfiniteDice',
    subtitle: 'Real 3D dice for every table.',
    summary:
      'Physical 3D dice that tumble, bounce and glow, from your iPhone to your Mac desktop. Land a natural 20 and the whole table celebrates with you.',
    icon,
    appStoreId: '6502107914',
    available: false,
    platforms: ['iPhone', 'iPad', 'Mac', 'Apple Watch', 'Apple TV'],
    palette: ['#3fb6d9', '#c04fd8'],
    hero: [
      { image: tray, device: 'iphone', alt: 'Dice of every style tumbling above the tray of designs.' },
      {
        image: handful,
        device: 'iphone',
        alt: 'A handful of purple dice, totalled at the top of the table.',
        video: 'infinitedice/iphone-roll',
      },
      { image: precious, device: 'iphone', alt: 'Gold, platinum and diamond dice, totalled at the top of the table.' },
    ],
    features: [
      {
        eyebrow: 'Real physics',
        title: 'Dice that behave like dice.',
        body: 'Every die is a physical object that tumbles, clatters off the walls and comes to rest on a face you can read. Shake your phone, tap Roll, or flick a single die across the table.',
        shot: { image: handful, device: 'iphone', alt: 'A full set of dice resting on the table with their total.' },
      },
      {
        eyebrow: 'Every die you need',
        title: 'd4 to d20. And then some.',
        body: 'The full polyhedral set, plus percentile dice, Fate dice and a coin. The readout adds it all up the moment the dice land, Fate dice either side of zero, coins heads or tails.',
        shot: { image: fate, device: 'iphone', alt: 'Four Fate dice showing pluses, minuses and blanks.' },
      },
      {
        eyebrow: 'Dice that shine',
        title: 'Lava, glass, chrome. Even diamond.',
        body: 'Lava that glows from within, marble, nebula, holograms, circuits and neon, each drawn with its own shader. Pick a style and every die of that design wears it.',
        shot: { image: precious, device: 'iphone', alt: 'Gold, platinum and diamond dice.' },
      },
      {
        eyebrow: 'A natural 20',
        title: 'A crit you can feel.',
        body: 'Roll a natural 20 and the winning face lights up, the readout burns gold under a crown and the sparks fly. A natural 1 gets its own little rain cloud.',
        shot: { image: natural20, device: 'iphone', alt: 'A natural 20 with a golden crown over the readout.' },
      },
      {
        eyebrow: 'Make it yours',
        title: 'Hold a die. Change anything.',
        body: 'Your designs wait in a tray at the edge of the table, each a shortcut to its usual roll: 3d6 for a fireball, a d20 for everything else. Hold any die and it rises onto a turntable, where you change its shape, its style and how many to roll.',
        shot: { image: turntable, device: 'iphone', alt: 'A lava d6 spinning on the turntable.' },
      },
    ],
    tiles: [
      { glyph: 'siri', title: 'Ask Siri', body: '“Roll a d20 in InfiniteDice.” Siri reads back what came up.' },
      { glyph: 'widget', title: 'Widgets', body: 'Roll your shortcuts with a tap, and see your last roll on the Home Screen.' },
      { glyph: 'control', title: 'Control Center', body: 'Roll a d20 or any shortcut without opening the app.' },
      { glyph: 'shortcuts', title: 'Shortcuts', body: 'Spotlight and Shortcuts roll any dice you name.' },
      { glyph: 'shareplay', title: 'Play together', body: 'Roll over FaceTime with SharePlay, or with devices nearby. Everyone sees the same dice.' },
      { glyph: 'nothing', title: 'Just dice', body: 'No ads. No accounts. No tracking. Nothing to sign up for.' },
    ],
    everywhere: [
      {
        image: macDesktop,
        device: 'mac',
        alt: 'Dice tumbling across a Mac desktop.',
        title: 'Mac',
        body: 'Dice tumble right over your screen, or behind your windows on the desktop, with a hot key to roll from any app.',
      },
      {
        image: tvTable,
        device: 'tv',
        alt: 'A table full of dice on Apple TV.',
        title: 'Apple TV',
        body: 'The whole table fills the screen for game night, played with the remote.',
      },
      {
        image: watchHandful,
        device: 'watch',
        alt: 'A d20 roll on Apple Watch.',
        title: 'Apple Watch',
        body: 'Roll from your wrist, and turn the Digital Crown to change your dice.',
      },
      {
        image: ipadTogether,
        device: 'ipad',
        alt: 'A shared roll on iPad.',
        video: 'infinitedice/ipad-roll',
        title: 'iPad',
        body: 'A table as big as the game. Roll with everyone on the call.',
      },
    ],
    gallery: [
      { image: natural20, device: 'iphone', alt: 'A natural 20.' },
      { image: handful, device: 'iphone', alt: 'A handful of dice.' },
      { image: precious, device: 'iphone', alt: 'Gold, platinum and diamond dice.' },
      { image: tray, device: 'iphone', alt: 'The tray of designs.' },
      { image: turntable, device: 'iphone', alt: 'The turntable.' },
      { image: coin, device: 'iphone', alt: 'A coin landing heads.' },
      { image: fate, device: 'iphone', alt: 'Fate dice.' },
      { image: percentile, device: 'iphone', alt: 'Percentile dice.' },
    ],
    faq: [
      {
        q: 'Are the rolls really random?',
        a: 'Yes. Every roll is a real physics simulation started from a random throw, and the result is whatever face lands up, just like dice on a table.',
      },
      {
        q: 'How do I roll a specific set of dice?',
        a: 'Tap a design in the tray to roll it. Hold any die, on the table or in the tray, to open the turntable and change its shape, style and how many to roll.',
      },
      {
        q: 'Do my dice sync between devices?',
        a: 'Yes. Your designs, roll history and settings sync through your own iCloud account, end-to-end encrypted. If you’re signed out of iCloud, everything stays on the device.',
      },
      {
        q: 'How do I roll with friends?',
        a: 'Start a FaceTime call and open InfiniteDice to roll together with SharePlay, or play with devices nearby. Everyone sees the same dice and who rolled what.',
      },
      {
        q: 'How do I use it with Siri?',
        a: 'Say “Roll a d20 in InfiniteDice”, or name any dice you like, such as “Roll 3d6 in InfiniteDice”. Siri rolls them and tells you the total.',
      },
      {
        q: 'Can I roll on the Mac without the app in the way?',
        a: 'Yes. The dice can play right over your screen, or down on the desktop behind your windows, and a hot key rolls from any app.',
      },
    ],
  },
];

export const appBySlug = (slug: string) => apps.find((app) => app.slug === slug);
