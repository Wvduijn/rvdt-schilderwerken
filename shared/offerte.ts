import { z } from 'zod'

export const dienstIds = [
  'renovlies',
  'buitenschilderwerk',
  'binnenschilderwerk',
  'houtrot',
  'sauswerk',
  'behang',
] as const

/** Plain labels for e-mails (server can't import app/content). Keep in sync with app/content/diensten.ts titles. */
export const dienstLabels: Record<(typeof dienstIds)[number], string> = {
  renovlies: 'Renovlies behangen',
  buitenschilderwerk: 'Buitenschilderwerk',
  binnenschilderwerk: 'Binnenschilderwerk',
  houtrot: 'Houtrot herstellen',
  sauswerk: 'Sauswerk en wandafwerking',
  behang: 'Behang en beglazing',
}

export const periodes = [
  'zo-snel-mogelijk',
  'binnen-3-maanden',
  'binnen-6-maanden',
  'later',
  'weet-ik-nog-niet',
] as const

export const periodeLabels: Record<(typeof periodes)[number], string> = {
  'zo-snel-mogelijk': 'Zo snel mogelijk',
  'binnen-3-maanden': 'Binnen 3 maanden',
  'binnen-6-maanden': 'Binnen 6 maanden',
  later: 'Later dit jaar of volgend jaar',
  'weet-ik-nog-niet': 'Weet ik nog niet',
}

const dutchPhone = /^(?:\+31|0031|0)(?:[1-9]\d{8}|6\d{8})$/

/** Shared between the client (inline validation) and server/api/offerte.post.ts */
export const offerteSchema = z.object({
  naam: z.string().trim().min(2, 'Vul uw naam in.').max(120, 'Deze naam is te lang.'),
  telefoon: z
    .string()
    .trim()
    .transform((v) => v.replace(/[\s\-()]/g, ''))
    .pipe(z.string().regex(dutchPhone, 'Vul een geldig telefoonnummer in.')),
  email: z.string().trim().email('Vul een geldig e-mailadres in.').max(200),
  plaats: z.string().trim().min(2, 'Vul uw woonplaats in.').max(80),
  werk: z.array(z.enum(dienstIds)).min(1, 'Kies minstens één soort werk.'),
  periode: z.enum(periodes, { message: 'Kies een gewenste periode.' }),
  omschrijving: z
    .string()
    .trim()
    .min(10, 'Beschrijf het werk in een paar woorden.')
    .max(3000, 'Houd de omschrijving onder de 3000 tekens.'),
  /** Object-storage keys of uploaded photos (uploaded via signed URL) */
  fotos: z.array(z.string().max(300)).max(8, "U kunt maximaal 8 foto's meesturen.").default([]),
  /** Honeypot — real visitors leave it empty; the server silently drops filled ones */
  website: z.string().max(500).optional().default(''),
})

export type OfferteInput = z.input<typeof offerteSchema>
export type OfferteData = z.output<typeof offerteSchema>
export type OfferteField = keyof OfferteInput
