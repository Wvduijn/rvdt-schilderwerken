import type { gsap as GSAP } from 'gsap'
import type { ScrollTrigger as ST } from 'gsap/ScrollTrigger'
import type { SplitText as SPLIT } from 'gsap/SplitText'
import type { Flip as FLIP } from 'gsap/Flip'

export interface GsapKit {
  gsap: typeof GSAP
  ScrollTrigger: typeof ST
  SplitText: typeof SPLIT
  Flip: typeof FLIP
  /** gsap.matchMedia scoped to the same lifecycle */
  mm: gsap.MatchMedia
}

/**
 * Runs `setup` client-side after mount, scoped to `scope` via gsap.context,
 * and reverts everything (tweens, ScrollTriggers, matchMedia) on unmount.
 */
export function useGsapContext(
  scope: Ref<HTMLElement | null | undefined>,
  setup: (kit: GsapKit) => void,
) {
  let ctx: gsap.Context | null = null
  let mm: gsap.MatchMedia | null = null

  onMounted(() => {
    const nuxt = useNuxtApp()
    const gsap = nuxt.$gsap as typeof GSAP
    if (!gsap || !scope.value) return
    mm = gsap.matchMedia(scope.value)
    ctx = gsap.context(() => {
      setup({
        gsap,
        ScrollTrigger: nuxt.$ScrollTrigger as typeof ST,
        SplitText: nuxt.$SplitText as typeof SPLIT,
        Flip: nuxt.$Flip as typeof FLIP,
        mm: mm!,
      })
    }, scope.value)
  })

  onBeforeUnmount(() => {
    mm?.revert()
    ctx?.revert()
    ctx = null
    mm = null
  })
}
