import type { SurfaceToken } from './theme'

export type DienstId =
  | 'renovlies'
  | 'buitenschilderwerk'
  | 'binnenschilderwerk'
  | 'houtrot'
  | 'sauswerk'
  | 'behang'

export interface Dienst {
  id: DienstId
  title: string
  description: string
  /** Extra line only used on the lead (renovlies) card. */
  solves?: string
  swatch: Extract<SurfaceToken, 'surface-swatch-sand' | 'surface-swatch-dust' | 'surface-swatch-warm'>
  lead?: boolean
  /** Material macro still — lead card only */
  image?: ImageAsset
}

export interface PaintColour {
  /** e.g. "RAL 7016" or "Sikkens ON.00.85" */
  code: string
  /** e.g. "Antracietgrijs" — optional for codes that carry no name */
  name?: string
  /** Only ever used for the chip fill. */
  hex: string
}

export interface ImageAsset {
  src: string
  alt: string
  width: number
  height: number
}

interface WerkBase {
  id: string
  caption: string
  colour: PaintColour
  /** Grid placement on desktop */
  layout: 'tall' | 'wide' | 'square'
}

export interface WerkImage extends WerkBase {
  kind: 'image'
  image: ImageAsset
}

export interface WerkVoorNa extends WerkBase {
  kind: 'voor-na'
  before: ImageAsset
  after: ImageAsset
}

export type WerkItem = WerkImage | WerkVoorNa

export interface Stap {
  number: string
  title: string
  text: string
}

export interface Testimonial {
  quote: string
  name: string
  place: string
  job: string
  placeholder: boolean
}

export interface FaqItem {
  id: string
  question: string
  answer: string
}

export interface Plaats {
  name: string
  /** Position on the stylised map, in the SVG's 0–400 × 0–500 viewBox */
  x: number
  y: number
  home?: boolean
}

export interface LegalDoc {
  id: 'privacy' | 'voorwaarden'
  title: string
  updated: string
  sections: { heading: string; body: string[] }[]
}

export interface NavItem {
  id: SectionId
  label: string
}

export type SectionId =
  | 'diensten'
  | 'werk'
  | 'werkwijze'
  | 'over'
  | 'werkgebied'
  | 'vragen'
  | 'offerte'
