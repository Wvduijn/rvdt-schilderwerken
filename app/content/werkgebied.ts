import type { Plaats } from '~/types/content'

/** Positions in a 0–400 × 0–500 viewBox; coastline runs along the left. */
export const plaatsen: Plaats[] = [
  { name: 'Noordwijkerhout', x: 150, y: 70 },
  { name: 'Lisse', x: 272, y: 52 },
  { name: 'Voorhout', x: 236, y: 128 },
  { name: 'Sassenheim', x: 316, y: 112 },
  { name: 'Noordwijk', x: 120, y: 160 },
  { name: 'Rijnsburg', x: 236, y: 236 },
  { name: 'Katwijk aan Zee', x: 96, y: 262, home: true },
  { name: 'Katwijk aan den Rijn', x: 168, y: 280 },
  { name: 'Oegstgeest', x: 296, y: 302 },
  { name: 'Valkenburg', x: 188, y: 336 },
  { name: 'Leiden', x: 326, y: 362 },
  { name: 'Wassenaar', x: 150, y: 430 },
]
