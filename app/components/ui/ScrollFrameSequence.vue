<script setup lang="ts">
import { scrub as SCRUB, media } from '~/constants/motion'

export interface FrameSet {
  /** Folder under /public, e.g. "/frames/hero/desktop" — files are 0001.webp … */
  path: string
  count: number
  ext: 'webp' | 'avif' | 'jpg'
  width: number
  height: number
}

export interface PosterSet {
  src: string
  alt: string
  width: number
  height: number
}

const props = withDefaults(
  defineProps<{
    desktop: FrameSet
    mobile: FrameSet
    poster: { desktop: PosterSet; mobile: PosterSet }
    /** Pin length in viewport heights */
    pinDesktop: number
    pinMobile: number
    /** Hero only: LCP image gets fetchpriority=high and eager loading */
    priority?: boolean
    scrub?: number
  }>(),
  { priority: false, scrub: SCRUB },
)

const emit = defineEmits<{
  /** Master timeline (duration 1 = whole pin) — the parent adds its labelled phases; null when static. */
  ready: [timeline: gsap.core.Timeline | null]
}>()

const root = ref<HTMLElement | null>(null)
const canvas = ref<HTMLCanvasElement | null>(null)
const live = ref(false)

function connectionIsSlow(): boolean {
  const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection
  return Boolean(c?.saveData || (c?.effectiveType && /(^|-)2g$|^3g$/.test(c.effectiveType)))
}

/** Every 8th frame first, then 4th, 2nd, rest — scrubbing works early and sharpens as it fills in. */
function loadOrder(count: number): number[] {
  const seen = new Set<number>()
  const order: number[] = []
  for (const step of [8, 4, 2, 1]) {
    for (let i = 0; i < count; i += step) {
      if (!seen.has(i)) {
        seen.add(i)
        order.push(i)
      }
    }
  }
  if (!seen.has(count - 1)) order.splice(1, 0, count - 1)
  return order
}

useGsapContext(root, ({ gsap, ScrollTrigger, mm }) => {
  const reduced = window.matchMedia(media.reduce).matches
  if (reduced || connectionIsSlow()) {
    emit('ready', null)
    return
  }

  mm.add({ isDesktop: media.desktop, isMobile: media.mobile }, (context) => {
    const isDesktop = Boolean(context.conditions?.isDesktop)
    const set = isDesktop ? props.desktop : props.mobile
    const pinLength = isDesktop ? props.pinDesktop : props.pinMobile
    const el = canvas.value
    const ctx2d = el?.getContext('2d', { alpha: false })
    if (!el || !ctx2d) return

    const frames: (ImageBitmap | null)[] = Array.from({ length: set.count }, () => null)
    const state = { frame: 0 }
    let drawn = -1
    let cancelled = false

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      el.width = Math.round(el.clientWidth * dpr)
      el.height = Math.round(el.clientHeight * dpr)
      drawn = -1
    }

    const nearestLoaded = (i: number): ImageBitmap | null => {
      for (let d = 0; d < set.count; d++) {
        const lo = frames[i - d]
        if (lo) return lo
        const hi = frames[i + d]
        if (hi) return hi
      }
      return null
    }

    const draw = () => {
      const i = Math.round(state.frame)
      if (i === drawn) return
      const bmp = nearestLoaded(i)
      if (!bmp) return
      // object-fit: cover
      const scale = Math.max(el.width / bmp.width, el.height / bmp.height)
      const w = bmp.width * scale
      const h = bmp.height * scale
      ctx2d.drawImage(bmp, (el.width - w) / 2, (el.height - h) / 2, w, h)
      if (frames[i]) drawn = i
    }

    const load = async () => {
      const order = loadOrder(set.count)
      const concurrency = 6
      let cursor = 0
      const worker = async () => {
        while (!cancelled && cursor < order.length) {
          const i = order[cursor++]!
          try {
            const res = await fetch(`${set.path}/${String(i + 1).padStart(4, '0')}.${set.ext}`)
            if (!res.ok) continue
            frames[i] = await createImageBitmap(await res.blob())
            if (i === 0 && !live.value) {
              live.value = true
              draw()
            }
            if (Math.abs(i - state.frame) < 4) drawn = -1
          } catch {
            /* a missing frame falls back to its nearest neighbour */
          }
        }
      }
      await Promise.all(Array.from({ length: concurrency }, worker))
    }

    size()
    const onResize = () => size()
    window.addEventListener('resize', onResize)
    gsap.ticker.add(draw)
    // The hero loads straight away; anything below the fold waits until it is ~1.5 screens away
    if (props.priority) load()
    else ScrollTrigger.create({ trigger: root.value, start: 'top bottom+=150%', once: true, onEnter: () => void load() })

    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: root.value,
        start: 'top top',
        end: () => `+=${window.innerHeight * pinLength}`,
        pin: true,
        scrub: props.scrub,
        anticipatePin: 1,
        invalidateOnRefresh: true,
      },
    })
    tl.to(state, { frame: set.count - 1, duration: 1 }, 0)
    emit('ready', tl)

    return () => {
      cancelled = true
      window.removeEventListener('resize', onResize)
      gsap.ticker.remove(draw)
      for (const f of frames) f?.close()
      live.value = false
      ScrollTrigger.refresh()
    }
  })
})
</script>

<template>
  <div ref="root" class="sfs" :class="{ 'is-live': live }">
    <picture class="sfs__poster">
      <source :media="media.mobile" :srcset="poster.mobile.src" :width="poster.mobile.width" :height="poster.mobile.height" />
      <img
        :src="poster.desktop.src"
        :alt="poster.desktop.alt"
        :width="poster.desktop.width"
        :height="poster.desktop.height"
        :fetchpriority="priority ? 'high' : 'auto'"
        :loading="priority ? 'eager' : 'lazy'"
        decoding="async"
      />
    </picture>
    <canvas ref="canvas" class="sfs__canvas" aria-hidden="true" data-sfs-canvas />
    <slot />
  </div>
</template>

<style scoped>
.sfs {
  position: relative;
  height: 100svh;
  min-height: 560px;
  overflow: hidden;
  background: var(--color-surface-deep);
}
.sfs__poster,
.sfs__poster img,
.sfs__canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.sfs__poster img {
  object-fit: cover;
}
/* The canvas only shows once a frame is drawn (alpha:false would paint black); then the poster steps aside */
.sfs__canvas {
  visibility: hidden;
}
.is-live .sfs__canvas {
  visibility: visible;
}
.is-live .sfs__poster {
  visibility: hidden;
}
</style>
