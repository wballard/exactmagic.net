import type { ImageMetadata } from 'astro';

import { styleGroups, styleSets, type StyleGroup } from './styles';

import icon from '../assets/infinitedice/icon.png';
import natural20 from '../assets/infinitedice/iphone/01-natural-20.png';
import samsTable from '../assets/infinitedice/iphone/game-night.png';
import handful from '../assets/infinitedice/iphone/02-handful.png';
import precious from '../assets/infinitedice/iphone/03-precious.png';
import tray from '../assets/infinitedice/iphone/06-tray.png';
import turntable from '../assets/infinitedice/iphone/09-turntable.png';
import fate from '../assets/infinitedice/iphone/13-fate.png';
import mayasTable from '../assets/infinitedice/ipad/game-night.png';
import ipadTogether from '../assets/infinitedice/ipad/14-together.png';
import macRoll from '../assets/infinitedice/mac/roll.png';
import tvTable from '../assets/infinitedice/tv/06-tv-table.png';
import watchHandful from '../assets/infinitedice/watch/03-watch-handful.png';
import exposureIcon from '../assets/multiple-exposure/icon.png';
import camera from '../assets/multiple-exposure/iphone/01-camera.png';
import blends from '../assets/multiple-exposure/iphone/02-blends.png';
import whiteBalance from '../assets/multiple-exposure/iphone/03-white-balance.png';
import burst from '../assets/multiple-exposure/iphone/10-burst.png';
import motion from '../assets/multiple-exposure/iphone/04-motion.png';
import library from '../assets/multiple-exposure/iphone/05-library.png';
import picture from '../assets/multiple-exposure/iphone/06-picture.png';
import edit from '../assets/multiple-exposure/iphone/07-edit.png';
import zoom from '../assets/multiple-exposure/iphone/08-zoom.png';
import blackAndWhite from '../assets/multiple-exposure/iphone/09-black-and-white.png';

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

/** One thing worth the whole width of the page. Two shots stand side by side, and their recordings play in step. */
export interface Showcase extends Omit<Feature, 'shot'> {
  shots: readonly (Shot & { caption?: string })[];
}

export interface Tile {
  /** A glyph from the Glyph component. */
  glyph: string;
  title: string;
  body: string;
}

/** A section of the app's page: a headline over what it shows. */
export interface Section<T> {
  headline: string;
  items: readonly T[];
}

/** Every look the app's dice come in, under the names the app gives them. */
export interface Styles extends Omit<Feature, 'shot'> {
  groups: readonly StyleGroup[];
}

export interface Place extends Shot {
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
  /** What to see first, each as wide as the page, right below the hero. */
  showcases?: readonly Showcase[];
  styles?: Styles;
  features: readonly Feature[];
  tiles: Section<Tile>;
  /** The app on its other devices. Left out for an app on one device. */
  everywhere?: Section<Place>;
  /** A row of screens to swipe through. */
  gallery: Section<Shot & { caption?: string }>;
  faq: readonly Question[];
}

export const appStoreUrl = (app: App) => (app.available ? `https://apps.apple.com/app/id${app.appStoreId}` : undefined);

/** Multiple Exposure's recordings, each over the still it starts from, shown wherever that still leads. */
const layering: Shot = {
  image: camera,
  device: 'iphone',
  alt: 'Trees and a low sun, layered from two frames in the viewfinder.',
  video: 'multiple-exposure/iphone-multiple',
};
const sweeping: Shot = {
  image: motion,
  device: 'iphone',
  alt: 'Trees blurred into soft streaks by moving the camera.',
  video: 'multiple-exposure/iphone-motion',
};
const zooming: Shot = {
  image: zoom,
  device: 'iphone',
  alt: 'The zoom dial open at the bottom of the viewfinder.',
  video: 'multiple-exposure/iphone-zoom',
};

/** A shot without its recording, for a place where something beside it already moves. */
const still = ({ video: _, ...shot }: Shot): Shot => shot;

/** InfiniteDice's styles, in the order its style wheel turns through them. */
const diceStyles = styleGroups('infinitedice');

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
        alt: 'Eight dice in eight Signature styles, with their total.',
        video: 'infinitedice/iphone-roll',
      },
      { image: precious, device: 'iphone', alt: 'Gold, platinum and diamond dice, totalled at the top of the table.' },
    ],
    showcases: [
      {
        eyebrow: 'On the Mac',
        title: 'Roll right over your work.',
        body: 'Press a hot key in any app and dice tumble across your screen, then line up under the result. Or let them play on the desktop, behind your windows.',
        shots: [
          {
            image: macRoll,
            device: 'mac',
            alt: 'Eight dice lined up over a window on the Mac, under a natural 20.',
            video: 'infinitedice/mac-roll',
          },
        ],
      },
      {
        eyebrow: 'Play together',
        title: 'Your friends’ dice. On your table.',
        body: 'Everyone rolls their own dice, and everyone watches them land, with names on every roll. Play over FaceTime with SharePlay, or with devices nearby.',
        shots: [
          {
            image: mayasTable,
            device: 'ipad',
            alt: 'Maya’s iPad: her red dice on the table with Sam’s green ones and Priya’s gold natural 20.',
            video: 'infinitedice/ipad-game-night',
            caption: 'Maya’s iPad',
          },
          {
            image: samsTable,
            device: 'iphone',
            alt: 'Sam’s iPhone, showing the same dice and the same three rolls.',
            video: 'infinitedice/iphone-game-night',
            caption: 'Sam’s iPhone',
          },
        ],
      },
    ],
    styles: {
      eyebrow: 'Dice that shine',
      title: `${diceStyles.flatMap(({ styles }) => styles).length} styles. Pick a favorite.`,
      body: 'Metals that catch the light. Gemstones you can see into. Spells that smolder and swirl. Hardwood grain, amber, moss and bone. Every Signature style is free. The rest come with Premium Dice, $9.99 a year in the US after a free week.',
      groups: diceStyles,
    },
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
        eyebrow: 'A natural 20',
        title: 'A crit you can feel.',
        body: 'Roll a natural 20 and the winning face lights up, the readout burns gold under a crown and the sparks fly. A natural 1 gets its own little rain cloud.',
        shot: { image: natural20, device: 'iphone', alt: 'A natural 20 with a golden crown over the readout.' },
      },
      {
        eyebrow: 'Make it yours',
        title: 'Hold a die. Change anything.',
        body: 'Your designs wait in a tray at the edge of the table, each a shortcut to its usual roll: 3d6 for a fireball, a d20 for everything else. Hold any die and it rises onto a turntable, where you change its shape, its style and how many to roll.',
        shot: { image: turntable, device: 'iphone', alt: 'A lava d8 spinning on the turntable.' },
      },
    ],
    tiles: {
      headline: 'Roll without even opening the app.',
      items: [
        { glyph: 'siri', title: 'Ask Siri', body: '“Roll a d20 in InfiniteDice.” Siri reads back what came up.' },
        {
          glyph: 'widget',
          title: 'Widgets',
          body: 'Roll your shortcuts with a tap, and see your last roll on the Home Screen.',
        },
        { glyph: 'control', title: 'Control Center', body: 'Roll a d20 or any shortcut without opening the app.' },
        { glyph: 'shortcuts', title: 'Shortcuts', body: 'Spotlight and Shortcuts roll any dice you name.' },
        {
          glyph: 'messages',
          title: 'Messages',
          body: 'Roll right in a conversation on iPhone or iPad, and everyone watches the dice land in the bubble.',
        },
        { glyph: 'nothing', title: 'Just dice', body: 'No ads. No accounts. No tracking. Free to play, with premium styles if you want them.' },
      ],
    },
    everywhere: {
      headline: 'Every screen at your table.',
      items: [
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
          alt: 'Three d20s rolled on Apple Watch, with their total.',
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
    },
    gallery: {
      headline: 'Every style is a full set.',
      items: styleSets('infinitedice'),
    },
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
        a: 'Start a FaceTime call and open InfiniteDice to roll together with SharePlay, or play with devices nearby. Everyone rolls their own dice, and you see your friends’ in their own styles and who rolled what.',
      },
      {
        q: 'How do I use it with Siri?',
        a: 'Say “Roll a d20 in InfiniteDice”, or name any dice you like, such as “Roll 3d6 in InfiniteDice”. Siri rolls them and tells you the total.',
      },
      {
        q: 'Can I roll on the Mac without the app in the way?',
        a: 'Yes. The dice can play right over your screen, or down on the desktop behind your windows, and a hot key rolls from any app.',
      },
      {
        q: 'What does it cost?',
        a: 'InfiniteDice is free: every die, every Signature style, and playing together. Premium Dice adds every other style, and each new one as it arrives, on all your devices. It’s $9.99 a year in the US, after a free week. With Family Sharing, one subscription covers your family. Apple handles the subscription, and you can cancel at any time in Settings: tap your name, then Subscriptions. Cancel at least a day before the free week ends and you pay nothing.',
      },
      {
        q: 'What happens to my dice if my subscription ends?',
        a: 'You keep every die, and can go on rolling. Dice in a premium style wear a free one instead. Subscribe again and each gets its own look back.',
      },
    ],
  },
  {
    slug: 'multiple-exposure',
    name: 'Multiple Exposure',
    subtitle: 'Many moments. One picture.',
    summary:
      'Layer 20 frames or more into one picture, right in the camera, and watch it build as you shoot. Hold the shutter for a burst, or move your iPhone and paint with the light.',
    icon: exposureIcon,
    appStoreId: '6851671546',
    available: false,
    platforms: ['iPhone'],
    palette: ['#f2784b', '#8a5a9e'],
    hero: [
      still(sweeping),
      layering,
      { image: blends, device: 'iphone', alt: 'A row of blends, each previewed on the picture.' },
    ],
    features: [
      {
        eyebrow: 'Multiple',
        title: 'See it before you take it.',
        body: 'Every frame you take stays in the viewfinder, blended with what the camera sees now. Line up the next one, press the shutter and watch the picture grow, 20 frames deep or more.',
        shot: layering,
      },
      {
        eyebrow: 'Burst',
        title: 'Hold on. Catch it all.',
        body: 'Hold the shutter and frame lands on frame until you let go, so a dancer, a wave or a passing train becomes one picture. Turn the camera over to set how fast.',
        shot: { image: burst, device: 'iphone', alt: 'A burst of frames layered into one picture.' },
      },
      {
        eyebrow: 'Blend',
        title: 'Lighten. Darken. Something stranger.',
        body: 'All the blend modes you know from the darkroom and the desktop, each shown on your own picture before you choose. Every frame can have its own, at any strength.',
        shot: { image: blends, device: 'iphone', alt: 'A row of blends, each previewed on the picture.' },
      },
      {
        eyebrow: 'Motion',
        title: 'Move the camera. On purpose.',
        body: 'Choose how long, press the shutter and sweep. Trees turn to brushstrokes and lights draw lines. Keep it smooth, or let the brightest or darkest parts leave trails. Then layer it with a still.',
        shot: sweeping,
      },
      {
        eyebrow: 'Black and white',
        title: 'Color over black and white.',
        body: 'Tap once and the next frame is black and white. Tap again and lay color over it. The color is always kept, so you can change your mind later.',
        shot: { image: blackAndWhite, device: 'iphone', alt: 'A color frame layered over a black and white one.' },
      },
      {
        eyebrow: 'Zoom',
        title: 'Every lens. Everywhere between.',
        body: 'Pinch anywhere in the viewfinder, or slide along the lens buttons for a zoom dial. Tap a lens to glide to it. Every frame can have its own zoom.',
        shot: zooming,
      },
      {
        eyebrow: 'Your light',
        title: 'Set the mood, frame by frame.',
        body: 'Give each frame its own white balance and exposure: one warm, the next cool. Save the white balances you love and use them again.',
        shot: { image: whiteBalance, device: 'iphone', alt: 'White balance presets from Shade to Tungsten.' },
      },
      {
        eyebrow: 'Edit',
        title: 'Change your mind any time.',
        body: 'Your frames are never flattened. Reorder them, swap a blend, turn one down or make it black and white, days later. Undo steps back through all of it.',
        shot: { image: edit, device: 'iphone', alt: 'Three frames and their blends in the editor.' },
      },
    ],
    tiles: {
      headline: 'Everything close at hand.',
      items: [
        {
          glyph: 'raw',
          title: 'RAW',
          body: 'Shoot RAW, or ProRAW on iPhones that have it, and keep every frame’s original.',
        },
        {
          glyph: 'lock',
          title: 'From the Lock Screen',
          body: 'Add its button to your Lock Screen or Control Center and start shooting at once.',
        },
        {
          glyph: 'shortcuts',
          title: 'Shortcuts',
          body: 'Take a frame, choose a blend or finish a picture from a shortcut.',
        },
        { glyph: 'photos', title: 'Saved to Photos', body: 'Finished pictures go to an album of their own in Photos.' },
        {
          glyph: 'fold',
          title: 'At home on iPhone Duo',
          body: 'Closed, open or half-folded on a table, the controls go where your hands are.',
        },
        { glyph: 'nothing', title: 'Just a camera', body: 'No ads. No accounts. No tracking. Free for a month, then one yearly subscription.' },
      ],
    },
    gallery: {
      headline: 'Take a closer look.',
      items: [
        { image: camera, device: 'iphone', alt: 'Two frames layered in the viewfinder.' },
        { image: blends, device: 'iphone', alt: 'Choosing a blend.' },
        { image: burst, device: 'iphone', alt: 'A burst in one picture.' },
        { image: motion, device: 'iphone', alt: 'A Motion picture.' },
        { image: blackAndWhite, device: 'iphone', alt: 'Color over black and white.' },
        { image: zoom, device: 'iphone', alt: 'The zoom dial.' },
        { image: whiteBalance, device: 'iphone', alt: 'White balance presets.' },
        { image: edit, device: 'iphone', alt: 'The editor.' },
        { image: picture, device: 'iphone', alt: 'A finished picture, saved to Photos.' },
        { image: library, device: 'iphone', alt: 'Your pictures.' },
      ],
    },
    faq: [
      {
        q: 'How do I make a multiple exposure?',
        a: 'Take a picture, then another. Each one joins the last in the viewfinder. Tap Blend to change how they mix, Undo to take one back, and Done when you like it.',
      },
      {
        q: 'How many frames can a picture have?',
        a: '20, 30 or 40, depending on your iPhone’s memory. The camera shows how many you’ve taken and how many there’s room for.',
      },
      {
        q: 'How do I take a burst?',
        a: 'Choose Burst, then hold the shutter or a volume button. Frames join the picture until you let go or it’s full. To set how fast, tap the gear at the top: the camera turns over, and Burst Speed is on the back.',
      },
      {
        q: 'What is Motion for?',
        a: 'It’s for intentional camera movement: moving the camera while the shutter is open, to blur a scene into shapes and color. Choose how long, press the shutter and sweep. Press again to stop early.',
      },
      {
        q: 'Can I mix still frames and Motion?',
        a: 'Yes. Any picture can have both, and a burst as well.',
      },
      {
        q: 'Can I shoot in black and white?',
        a: 'Yes, one frame at a time. Tap the half-filled circle in the corner of the viewfinder, and the next frames are black and white until you tap it again. To change a frame later, open the picture, tap Edit, then Adjust, and choose the frame. In a black and white frame, Warmth makes reds and skies lighter or darker, like a filter on film.',
      },
      {
        q: 'Can I zoom between lenses?',
        a: 'Yes. Pinch anywhere in the viewfinder, or slide along the lens buttons for a zoom dial, and tap a lens to glide to it. Each frame can have its own zoom. ProRAW works at any zoom. RAW needs a whole lens, such as 0.5× or 1×; zoomed in between, or at a 2× that uses the middle of the main camera, pictures are saved as HEIC.',
      },
      {
        q: 'Can I change a picture after I’ve finished it?',
        a: 'Yes. Tap the small picture beside the shutter to see your pictures, open one and tap Edit. The frames are still separate, so you can change any of them and save it to Photos again.',
      },
      {
        q: 'Where are my pictures?',
        a: 'In the app, and in Photos, in an album called Multiple Exposure. If you don’t give full access to Photos, they’re kept in the app, and added to your library if you allow that.',
      },
      {
        q: 'What does it cost?',
        a: 'The first month is free, with everything in the app. After that it’s $19.99 a year in the US, and about the same elsewhere. With Family Sharing, one subscription covers up to five more people in your family. Apple handles the subscription, and you can cancel at any time in Settings: tap your name, then Subscriptions. Cancel at least a day before the free month ends and you pay nothing.',
      },
      {
        q: 'What happens if my subscription ends?',
        a: 'The app asks you to subscribe again before you can use it. Your pictures and their frames are kept on your iPhone until you do, as long as you don’t delete the app, and pictures already saved to Photos stay there.',
      },
      {
        q: 'Which iPhones does it work on?',
        a: 'It’s made for iPhone 15 and later, and needs iOS 27.3 or later.',
      },
    ],
  },
];

export const appBySlug = (slug: string) => apps.find((app) => app.slug === slug);

/** Every app's name, as a sentence would list them: “InfiniteDice and Multiple Exposure”. */
export const appNames = new Intl.ListFormat('en', { type: 'conjunction' }).format(apps.map((app) => app.name));
