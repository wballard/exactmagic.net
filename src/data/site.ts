/** Everything about Exact Magic itself, said once. */
export const site = {
  name: 'Exact Magic',
  tagline: 'Exact where it counts. Magic everywhere else.',
  /** What search results and shared links say, where the tagline alone wouldn't explain itself. */
  description: 'Exact Magic makes apps for iPhone, iPad, Mac, Apple Watch and Apple TV.',
  supportEmail: 'support@exactmagic.net',
  url: 'https://exactmagic.net',
} as const;

export const nav = [
  { href: '/', label: 'Apps' },
  { href: '/support', label: 'Support' },
  { href: '/privacy', label: 'Privacy' },
] as const;
