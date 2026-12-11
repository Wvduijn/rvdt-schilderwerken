/** Shared motion tokens — a painter's hand is steady: slow, weighted, nothing springy. */
export const ease = {
  reveal: 'power3.out',
  cinematic: 'expo.out',
  move: 'power2.inOut',
  linear: 'none',
} as const

export const duration = {
  instant: 0.4,
  short: 0.5,
  base: 0.8,
  long: 1.2,
} as const

export const stagger = {
  tight: 0.06,
  loose: 0.1,
} as const

export const scrub = 0.6

/** Pin lengths for the scroll-scrubbed films, in viewport heights */
export const pin = {
  heroDesktop: 2.5,
  heroMobile: 1.8,
  glans: 1,
} as const

export const media = {
  desktop: '(min-width: 768px)',
  mobile: '(max-width: 767px)',
  reduce: '(prefers-reduced-motion: reduce)',
  motionOk: '(prefers-reduced-motion: no-preference)',
} as const

export const OPENING_SESSION_KEY = 'rt-opening-played'
