/**
 * Business details. Everything marked TODO is a placeholder —
 * replace before going live (also update content/legal.ts).
 */
export const site = {
  name: 'RT Schilderwerken',
  owner: 'René van der Tuijn',
  tagline: 'Strak geschilderd. Eerlijk geprijsd.',
  // TODO: real phone number
  phone: { display: '06 12 34 56 78', href: 'tel:+31612345678' },
  // TODO: real e-mail
  email: 'info@rtschilderwerken.nl',
  address: {
    // TODO: real street address
    street: 'Voorbeeldstraat 1',
    postalCode: '2221 AA',
    city: 'Katwijk aan Zee',
    country: 'NL',
  },
  geo: { lat: 52.2034, lng: 4.3988 },
  mapUrl: 'https://maps.apple.com/?q=Katwijk%20aan%20Zee&ll=52.2034,4.3988',
  // TODO: real handle
  instagram: { handle: '@rtschilderwerken', url: 'https://www.instagram.com/rtschilderwerken/' },
  // TODO: real registration numbers
  kvk: '12345678',
  btw: 'NL000000000B01',
  hours: [
    { days: 'Maandag t/m vrijdag', time: '07:30 – 17:00' },
    { days: 'Zaterdag', time: 'Op afspraak' },
  ],
  stats: {
    years: 20,
    // TODO: confirm with René
    projects: 300,
  },
} as const
