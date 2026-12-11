import type Lenis from 'lenis'

interface ScrollToOptions {
  offset?: number
  immediate?: boolean
  onComplete?: () => void
}

/** Smooth-scroll helpers that fall back to native scrolling when Lenis is off (reduced motion). */
export function useLenis() {
  const nuxt = useNuxtApp()
  const lenis = computed<Lenis | null>(() => (import.meta.client ? (nuxt.$lenis as Ref<Lenis | null>).value : null))

  function headerOffset(): number {
    if (!import.meta.client) return 0
    const v = getComputedStyle(document.documentElement).getPropertyValue('--header-h')
    return -(Number.parseFloat(v) || 72)
  }

  function scrollTo(target: string | HTMLElement | number, opts: ScrollToOptions = {}) {
    if (!import.meta.client) return
    const offset = opts.offset ?? headerOffset()
    const l = lenis.value
    if (l) {
      l.scrollTo(target, {
        offset,
        immediate: opts.immediate,
        duration: 1.4,
        easing: (t: number) => 1 - Math.pow(1 - t, 4),
        onComplete: opts.onComplete,
      })
      return
    }
    const el = typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target
    const top =
      typeof el === 'number' ? el : el ? el.getBoundingClientRect().top + window.scrollY + offset : 0
    window.scrollTo({ top, behavior: 'auto' })
    opts.onComplete?.()
  }

  const stop = () => lenis.value?.stop()
  const start = () => lenis.value?.start()

  return { lenis, scrollTo, stop, start }
}
