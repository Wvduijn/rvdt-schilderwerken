<script setup lang="ts">
import type { gsap as GSAP } from 'gsap'
import type { FrameSet, PosterSet } from '~/components/ui/ScrollFrameSequence.vue'
import { ease, media, pin } from '~/constants/motion'

/** 6b — De strakke lijn. Motion moment 2b: light sweeps over black gloss lacquer and a window reflection settles in it. */
const frames: { desktop: FrameSet; mobile: FrameSet } = {
  desktop: { path: '/frames/glans/desktop', count: 60, ext: 'webp', width: 1440, height: 810 },
  mobile: { path: '/frames/glans/mobile', count: 60, ext: 'webp', width: 810, height: 1440 },
}
const poster: { desktop: PosterSet; mobile: PosterSet } = {
  desktop: {
    src: '/img/glans-start-16x9.jpg',
    alt: 'Zwart hoogglans gelakt deurpaneel in warm strijklicht',
    width: 2400,
    height: 1357,
  },
  mobile: {
    src: '/img/glans-start-9x16.jpg',
    alt: 'Zwart hoogglans gelakt deurpaneel in warm strijklicht',
    width: 1357,
    height: 2400,
  },
}

const root = ref<HTMLElement | null>(null)
const line = ref<HTMLElement | null>(null)
const isStatic = ref(false)
const nuxt = useNuxtApp()

function onReady(tl: gsap.core.Timeline | null) {
  if (!tl) {
    isStatic.value = true
    return
  }
  const gsap = nuxt.$gsap as typeof GSAP
  const SplitText = nuxt.$SplitText as typeof import('gsap/SplitText').SplitText
  if (!line.value) return
  const split = SplitText.create(line.value, { type: 'words', mask: 'words' })
  gsap.set(line.value, { autoAlpha: 1 })
  // The line appears as the window reflection settles in the lacquer
  tl.from(split.words, { yPercent: 110, duration: 0.2, stagger: 0.03, ease: ease.reveal }, 0.55)
}

// Motion moment 7 — the film arrives as a rounded frame and opens to full width just as it pins
useGsapContext(root, ({ gsap, mm }) => {
  mm.add(media.motionOk, () => {
    const layers = root.value?.querySelectorAll('.sfs__poster, [data-sfs-canvas]')
    if (!layers?.length) return
    gsap.fromTo(
      layers,
      { clipPath: 'inset(12% 8% 12% 8% round 40px)' },
      {
        clipPath: 'inset(0% 0% 0% 0% round 0px)',
        ease: 'none',
        scrollTrigger: { trigger: root.value, start: 'top 95%', end: 'top top', scrub: true },
      },
    )
  })
})
</script>

<template>
  <section ref="root" class="strak on-dark" data-header-tone="dark" aria-labelledby="strak-title">
    <UiScrollFrameSequence
      :desktop="frames.desktop"
      :mobile="frames.mobile"
      :poster="isStatic ? { desktop: { ...poster.desktop, src: '/img/glans-end-16x9.jpg' }, mobile: { ...poster.mobile, src: '/img/glans-end-9x16.jpg' } } : poster"
      :pin-desktop="pin.glans"
      :pin-mobile="pin.glans"
      @ready="onReady"
    >
      <div class="strak__copy container-site">
        <h2 id="strak-title" ref="line" class="strak__line" :class="{ 'is-static': isStatic }">
          Altijd een strak resultaat.
        </h2>
      </div>
    </UiScrollFrameSequence>
  </section>
</template>

<style scoped>
.strak {
  background: var(--color-surface-deep);
  color: var(--color-text-inverse);
}
.strak__copy {
  position: absolute;
  inset: auto 0 0;
  padding-bottom: clamp(96px, 12vh, 136px);
}
.strak__line {
  max-width: 12ch;
  font-size: var(--text-display);
  line-height: var(--text-display--line-height);
  letter-spacing: var(--text-display--letter-spacing);
}
:global(.js) .strak__line {
  visibility: hidden;
}
:global(.js) .strak__line.is-static {
  visibility: visible;
}
</style>
