/**
 * Business details. Everything marked TODO is a placeholder —
 * replace before going live (also update content/legal.ts).
 */
export const site = {
  name: 'René van der Tuijn Schilderwerken',
  owner: 'René van der Tuijn',
  tagline: 'Strak geschilderd. Eerlijk geprijsd.',
  // TODO: real phone number
  phone: { display: '06 52 07 41 66', href: 'tel:+31652074166' },
  // TODO: real e-mail
  email: 'contact@rvdtuijn-schilderwerken.nl',
  address: {
    // TODO: real street address
    street: 'Abeelplein 31',
    postalCode: '2225 NH',
    city: 'Katwijk aan Zee',
    country: 'NL',
  },
  geo: { lat: 52.2034, lng: 4.3988 },
  mapUrl: 'https://maps.apple.com/?q=Katwijk%20aan%20Zee&ll=52.2034,4.3988',
  // TODO: real handle
  instagram: { handle: '@renev.d.tuijn', url: 'https://www.instagram.com/renev.d.tuijn/' },
  // TODO: real registration numbers
  kvk: '99533073',
  btw: 'NL005395502B16',
  hours: [
    { days: 'Maandag t/m vrijdag', time: '07:30 – 17:00' },
    { days: 'Zaterdag', time: 'Op afspraak' },
  ],
  stats: {
    years: 5,
    // TODO: confirm with René
    projects: 10,
  },
} as const
