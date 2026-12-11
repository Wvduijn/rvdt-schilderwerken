import type { WerkItem } from '~/types/content'

/**
 * Six tiles chosen by René. Swap images and captions here to refresh the selection.
 * Images are Higgsfield placeholders — replace with René's own detail photos, cropped the same way.
 * Bento order (desktop, 12 columns, three equal-height rows): wide(8) tall(4) / square(5) wide(7) / wide(7) tall(5)
 */
export const werk: WerkItem[] = [
  {
    id: 'plafond-renovlies',
    kind: 'voor-na',
    layout: 'wide',
    caption: 'Renovlies op gescheurd plafond · Katwijk aan Zee',
    colour: { code: 'Sikkens ON.00.85', hex: '#E8E4DA' },
    before: {
      src: '/img/werk-plafond-voor.jpg',
      alt: 'Oud pleisterplafond met haarscheuren en oneffen plekken, in strijklicht',
      width: 1600,
      height: 1195,
    },
    after: {
      src: '/img/werk-plafond-na.jpg',
      alt: 'Hetzelfde plafond na renovlies en twee lagen verf: glad en zonder scheuren',
      width: 1600,
      height: 1195,
    },
  },
  {
    id: 'kozijn',
    kind: 'image',
    layout: 'tall',
    caption: 'Kozijnen gelakt · Katwijk aan Zee',
    colour: { code: 'RAL 9001', name: 'Crèmewit', hex: '#E9E0D2' },
    image: {
      src: '/img/werk-kozijn.jpg',
      alt: 'Hoek van een kozijn in crèmewitte hoogglanslak met een strakke snijlijn langs het glas',
      width: 1280,
      height: 1600,
    },
  },
  {
    id: 'trap',
    kind: 'image',
    layout: 'square',
    caption: 'Trapspijlen gelakt · Oegstgeest',
    colour: { code: 'RAL 7016', name: 'Antracietgrijs', hex: '#383E42' },
    image: {
      src: '/img/werk-trap.jpg',
      alt: 'Gedraaide trapspijl in antracietgrijze zijdeglanslak',
      width: 1600,
      height: 1600,
    },
  },
  {
    id: 'vensterbank',
    kind: 'voor-na',
    layout: 'wide',
    caption: 'Vensterbank hersteld en gelakt · Noordwijk',
    colour: { code: 'RAL 9001', name: 'Crèmewit', hex: '#E9E0D2' },
    before: {
      src: '/img/werk-vensterbank-voor.jpg',
      alt: 'Verweerde vensterbank met bladderende witte verf en grijs hout',
      width: 1600,
      height: 1195,
    },
    after: {
      src: '/img/werk-vensterbank-na.jpg',
      alt: 'Dezelfde vensterbank na herstel, gegrond en in crèmewitte hoogglans gelakt',
      width: 1600,
      height: 1195,
    },
  },
  {
    id: 'renovlies-wand',
    kind: 'image',
    layout: 'wide',
    caption: 'Renovlies op wand · Katwijk aan den Rijn',
    colour: { code: 'RAL 9010', name: 'Zuiver wit', hex: '#F1ECE1' },
    image: {
      src: '/img/werk-renovlies.jpg',
      alt: 'Brede spaan drukt een baan renovlies tegen de wand; het glasvliesweefsel is zichtbaar in strijklicht',
      width: 1600,
      height: 1195,
    },
  },
  {
    id: 'voordeur',
    kind: 'image',
    layout: 'tall',
    caption: 'Paneeldeur geschilderd · Rijnsburg',
    colour: { code: 'RAL 6009', name: 'Dennengroen', hex: '#31372B' },
    image: {
      src: '/img/werk-deur.jpg',
      alt: 'Profiel van een paneeldeur in donker dennengroen, zijdeglans',
      width: 1195,
      height: 1600,
    },
  },
]

/** The chip shown pinned in the hero during the coverage phase */
export const heroColour = { code: 'RAL 9003', name: 'Signaalwit', hex: '#ECECE7' } as const
