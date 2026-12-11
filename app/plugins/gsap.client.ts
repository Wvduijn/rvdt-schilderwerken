import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Flip } from 'gsap/Flip'
import { SplitText } from 'gsap/SplitText'
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin'
import Lenis from 'lenis'
import { media } from '~/constants/motion'

export default defineNuxtPlugin({
  name: 'gsap',
  enforce: 'pre',
  setup() {
    gsap.registerPlugin(ScrollTrigger, Flip, SplitText, DrawSVGPlugin)
    gsap.defaults({ ease: 'power3.out', duration: 0.8 })

    const reduce = window.matchMedia(media.reduce)
    let lenis: Lenis | null = null
    const tick = (time: number) => lenis?.raf(time * 1000)

    const start = () => {
      if (lenis) return
      lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, autoRaf: false, anchors: false })
      lenis.on('scroll', ScrollTrigger.update)
      gsap.ticker.add(tick)
      gsap.ticker.lagSmoothing(0)
      lenisRef.value = lenis
    }

    const stop = () => {
      if (!lenis) return
      gsap.ticker.remove(tick)
      lenis.destroy()
      lenis = null
      lenisRef.value = null
    }

    const lenisRef = shallowRef<Lenis | null>(null)

    // Reduced motion: native scroll, no Lenis
    if (!reduce.matches) start()
    reduce.addEventListener('change', (e) => (e.matches ? stop() : start()))

    // Re-measure once every image has loaded so pins never mis-measure
    window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true })
    // …and once the webfont has swapped in, since it changes every text block's height
    document.fonts?.ready.then(() => ScrollTrigger.refresh())

    return {
      provide: {
        gsap,
        ScrollTrigger,
        Flip,
        SplitText,
        lenis: lenisRef,
      },
    }
  },
})
