import type { GsapKit } from './useGsapContext'
import { duration, ease, stagger } from '~/constants/motion'

/**
 * Motion moment 3 — kleurstalen die vullen.
 * The one shared chip timeline: the [data-chip-fill] of a chip grows 0 → 100% width
 * (as scaleX), as though the colour is being applied. Every chip on the page uses this.
 */
export function fillChips(gsap: GsapKit['gsap'], targets: HTMLElement[] | HTMLElement) {
  return gsap.fromTo(
    targets,
    { scaleX: 0 },
    { scaleX: 1, duration: duration.short, ease: ease.reveal, stagger: stagger.tight, transformOrigin: 'left center' },
  )
}
