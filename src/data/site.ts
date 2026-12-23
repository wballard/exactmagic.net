/** Everything about Exact Magic itself, said once. */
export const site = {
  name: 'Exact Magic',
  tagline: 'Small, carefully made apps for iPhone, iPad, Mac, Apple Watch and Apple TV.',
  supportEmail: 'support@exactmagic.net',
  url: 'https://exactmagic.net',
} as const;

export const nav = [
  { href: '/', label: 'Apps' },
  { href: '/support', label: 'Support' },
  { href: '/privacy', label: 'Privacy' },
] as const;
