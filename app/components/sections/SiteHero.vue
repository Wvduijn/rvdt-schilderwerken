<script setup lang="ts">
import type { gsap as GSAP } from 'gsap'
import type { FrameSet, PosterSet } from '~/components/ui/ScrollFrameSequence.vue'
import { site } from '~/content/site'
import { heroColour } from '~/content/werk'
import { duration, ease, pin, stagger } from '~/constants/motion'
import type { Tone } from '~/types/theme'

/**
 * Hero — "De eerste laag". Motion moment 2: the scroll is the brush.
 * One coat of platinum lacquer covers a matte black panel, so the film carries the site from dark
 * to light. The last frame keeps the lacquered wood behind the closing line; a soft fade at the
 * bottom edge hands it over to the page colour of the next section.
 * Phases on one master timeline (0–1 = whole pin):
 *   zwart 0–.10 · de streek .10–.55 · dekking .55–.85 · platina .85–1
 */
const emit = defineEmits<{ ready: [] }>()

const frames: { desktop: FrameSet; mobile: FrameSet } = {
  desktop: { path: '/frames/hero/desktop', count: 150, ext: 'webp', width: 1920, height: 1080 },
  mobile: { path: '/frames/hero/mobile', count: 90, ext: 'webp', width: 990, height: 1760 },
}
const poster: { desktop: PosterSet; mobile: PosterSet } = {
  desktop: {
    src: '/img/hero-start-16x9.jpg',
    alt: 'Matzwart gegrond houten paneel in laag, warm strijklicht',
    width: 2400,
    height: 1357,
  },
  mobile: {
    src: '/img/hero-start-9x16.jpg',
    alt: 'Matzwart gegrond houten paneel in laag, warm strijklicht',
    width: 1357,
    height: 2400,
  },
}

const root = ref<HTMLElement | null>(null)
const copy = ref<HTMLElement | null>(null)
const scrim = ref<HTMLElement | null>(null)
const headline = ref<HTMLElement | null>(null)
const trust = ref<HTMLElement | null>(null)
const actions = ref<HTMLElement | null>(null)
const chip = ref<HTMLElement | null>(null)
const closing = ref<HTMLElement | null>(null)
const closingLogo = ref<HTMLElement | null>(null)
const fade = ref<HTMLElement | null>(null)
const cue = ref<HTMLElement | null>(null)
const isStatic = ref(false)
/** The header reads this: dark over the black panel, light once the coat covers the frame */
const heroTone = ref<Tone>('dark')

const { compact } = useHeaderState()
const nuxt = useNuxtApp()

let revealPlayed = false

/** Called by the page once the opening sequence has uncovered the hero */
function playIntro() {
  if (revealPlayed || !import.meta.client) return
  revealPlayed = true
  const gsap = nuxt.$gsap as typeof GSAP
  const SplitText = nuxt.$SplitText as typeof import('gsap/SplitText').SplitText
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  gsap.set(root.value!.querySelectorAll('[data-intro]'), { visibility: 'visible' })
  if (reduce || !headline.value) {
    // End state at once: nothing here may depend on a tween finishing
    gsap.set([trust.value, headline.value, actions.value, cue.value], { autoAlpha: 1 })
    return
  }

  SplitText.create(headline.value, {
    type: 'lines',
    mask: 'lines',
    linesClass: 'hero-line',
    autoSplit: true,
    onSplit(self) {
      return gsap
        .timeline()
        .from(trust.value, { yPercent: 100, autoAlpha: 0, duration: duration.base, ease: ease.reveal })
        .from(self.lines, { yPercent: 110, duration: duration.long, ease: ease.cinematic, stagger: stagger.loose }, 0.1)
        .from(actions.value, { autoAlpha: 0, y: 12, duration: duration.base, ease: ease.reveal }, 0.5)
        .from(cue.value, { autoAlpha: 0, duration: duration.base }, 0.8)
    },
  })
}

function onSequenceReady(tl: gsap.core.Timeline | null) {
  if (!tl) {
    isStatic.value = true
    emit('ready')
    return
  }
  buildPhases(tl)
  emit('ready')
}

function buildPhases(tl: gsap.core.Timeline) {
  const SplitText = nuxt.$SplitText as typeof import('gsap/SplitText').SplitText
  const chipFill = chip.value?.querySelector('[data-chip-fill]')

  tl.addLabel('zwart', 0).addLabel('streek', 0.1).addLabel('dekking', 0.55).addLabel('platina', 0.85)

  // Header gets its material as soon as the stroke starts, so "Offerte aanvragen" is always reachable;
  // it switches to its light tone once the coat has covered the top of the frame
  tl.eventCallback('onUpdate', () => {
    const p = tl.scrollTrigger?.progress ?? 0
    if (compact.value !== p >= 0.08) compact.value = p >= 0.08
    const next: Tone = p >= LIGHT_FROM ? 'light' : 'dark'
    if (heroTone.value !== next) heroTone.value = next
  })

  // De streek — the copy lifts away so the film takes over
  tl.to(cue.value, { autoAlpha: 0, duration: 0.03 }, 0.02)
    .to(headline.value, { yPercent: -12, scale: 1.04, autoAlpha: 0, duration: 0.13, ease: 'power1.in' }, 0.05)
    .to(trust.value, { autoAlpha: 0, y: -24, duration: 0.09, ease: 'power1.in' }, 0.05)
    .to(actions.value, { autoAlpha: 0, y: -32, duration: 0.11, ease: 'power1.in' }, 0.06)
    .to(scrim.value, { autoAlpha: 0, duration: 0.12 }, 0.06)
    .set(copy.value, { autoAlpha: 0 }, 0.19)

  // Dekking — the paint chip of this coat slides in and fills
  tl.fromTo(chip.value, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.07, ease: ease.reveal }, 'dekking')
  if (chipFill) tl.fromTo(chipFill, { scaleX: 0 }, { scaleX: 1, duration: 0.08, ease: ease.reveal }, 'dekking+=0.04')
  tl.to(chip.value, { autoAlpha: 0, y: -16, duration: 0.05 }, 'platina-=0.04')

  // The bottom edge melts into the page colour, so the next section doesn't start on a hard cut
  tl.fromTo(fade.value, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.1, ease: 'none' }, 'platina')

  // Platina — the frame is now the page colour; the logo and closing line resolve on it
  if (closing.value) {
    const split = SplitText.create(closing.value, { type: 'lines', mask: 'lines', linesClass: 'hero-closing-line' })
    tl.fromTo(
      closingLogo.value,
      { autoAlpha: 0, y: 24 },
      { autoAlpha: 1, y: 0, duration: 0.07, ease: ease.reveal },
      'platina',
    )
      .set(closing.value, { autoAlpha: 1 }, 'platina')
      .from(split.lines, { yPercent: 110, duration: 0.08, stagger: 0.02, ease: ease.reveal }, 'platina+=0.01')
  }
}

/** Pin progress from which the top of the frame is covered (measured on the film) */
const LIGHT_FROM = 0.45

defineExpose({ playIntro })

onMounted(() => {
  // In static mode nothing pins: the header follows plain scroll position
  const onScroll = () => {
    if (isStatic.value) compact.value = window.scrollY > window.innerHeight * 0.6
  }
  window.addEventListener('scroll', onScroll, { passive: true })
  onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))
})
</script>

<template>
  <section
    id="top"
    ref="root"
    class="hero"
    :class="{ 'on-dark': heroTone === 'dark' }"
    :data-header-tone="heroTone"
    aria-labelledby="hero-title"
  >
    <UiScrollFrameSequence
      :desktop="frames.desktop"
      :mobile="frames.mobile"
      :poster="poster"
      :pin-desktop="pin.heroDesktop"
      :pin-mobile="pin.heroMobile"
      priority
      @ready="onSequenceReady"
    >
      <div ref="scrim" class="hero__scrim" aria-hidden="true" />

      <div ref="copy" class="hero__copy container-site">
        <p ref="trust" data-intro class="hero__trust eyebrow">
          Vertrouwd door {{ site.stats.projects }}+ huishoudens in de Bollenstreek
        </p>
        <h1 id="hero-title" ref="headline" data-intro class="hero__title">
          Schilderwerk binnen en buiten in Katwijk aan Zee
        </h1>
        <div ref="actions" data-intro class="hero__actions">
          <p class="hero__lead">Specialist in renovlies. Vrijblijvende offerte in Katwijk en omstreken.</p>
          <div class="hero__buttons">
            <UiButton href="#offerte" tone="dark">Vraag een vrijblijvende offerte aan</UiButton>
            <UiButton :href="site.phone.href" variant="secondary" tone="dark">Bel {{ site.phone.display }}</UiButton>
          </div>
        </div>
      </div>

      <div ref="chip" class="hero__chip" aria-hidden="true">
        <span class="eyebrow hero__chip-eyebrow">Eerste laag</span>
        <UiPaintChip :colour="heroColour" tone="dark" size="tile" />
      </div>

      <div ref="fade" class="hero__fade" aria-hidden="true" />

      <div v-if="!isStatic" class="hero__closing" aria-hidden="true">
        <div ref="closingLogo" class="hero__closing-logo">
          <UiLogoMark variant="mark" title="" />
        </div>
        <p ref="closing" class="hero__closing-text">{{ site.tagline }}</p>
      </div>

      <div ref="cue" data-intro class="hero__cue" aria-hidden="true">
        <span>Scroll</span>
        <span class="hero__cue-line" />
      </div>
    </UiScrollFrameSequence>

    <!-- Static / reduced-motion: the closing line as the next block -->
    <div v-if="isStatic" class="hero__static-closing">
      <div class="hero__closing hero__closing--static container-site">
        <UiLogoMark variant="mark" title="" class="hero__closing-logo" />
        <p>{{ site.tagline }}</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  background: var(--color-surface-deep);
  color: var(--color-text-inverse);
}
.hero__scrim {
  position: absolute;
  inset: 0;
  pointer-events: none;
  /* legibility only: deepens the film's own shadow side behind the centred copy */
  background: radial-gradient(
    ellipse 70% 60% at 50% 55%,
    color-mix(in srgb, var(--color-surface-deep) 55%, transparent) 0%,
    transparent 100%
  );
}
.hero__copy {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding-top: var(--header-h);
  padding-bottom: clamp(56px, 9vh, 96px);
  text-align: center;
}
.hero__trust {
  color: var(--color-accent-warm);
  margin-bottom: 20px;
}
.hero__title {
  max-width: 17ch;
  font-size: var(--text-display);
  line-height: var(--text-display--line-height);
  letter-spacing: var(--text-display--letter-spacing);
  will-change: transform, opacity;
}
.hero__actions {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-top: 24px;
}
.hero__lead {
  max-width: 34ch;
  font-size: var(--text-lead);
  line-height: var(--text-lead--line-height);
  letter-spacing: var(--text-lead--letter-spacing);
  color: var(--color-text-inverse-muted);
}
.hero__buttons {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
  margin-top: 32px;
}
/* The coat's own paint chip, on a dark glass card so it reads over the white lacquer */
.hero__chip {
  position: absolute;
  left: 50%;
  /* clear the mobile call bar */
  bottom: calc(96px + env(safe-area-inset-bottom));
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 16px 20px;
  border-radius: var(--radius-tile-sm);
  translate: -50% 0;
  white-space: nowrap;
  background: color-mix(in srgb, var(--color-surface-dark) 82%, transparent);
  -webkit-backdrop-filter: saturate(180%) blur(20px);
  backdrop-filter: saturate(180%) blur(20px);
  color: var(--color-text-inverse);
  opacity: 0;
  visibility: hidden;
}
.hero__chip-eyebrow {
  color: var(--color-accent-warm);
}
.hero__fade {
  position: absolute;
  inset: auto 0 0;
  height: 28%;
  pointer-events: none;
  background: linear-gradient(to bottom, transparent, var(--color-surface-page));
  opacity: 0;
  visibility: hidden;
}
.hero__closing {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 0 16px;
  text-align: center;
  font-family: var(--font-heading);
  font-weight: 600;
  font-size: var(--text-display);
  line-height: var(--text-display--line-height);
  letter-spacing: var(--text-display--letter-spacing);
  color: var(--color-text-body);
  pointer-events: none;
}
.hero__closing-text {
  max-width: 14ch;
  visibility: hidden;
}
.hero__closing-logo {
  /* also bounded by height, so logo and line fit on short screens */
  --logo-w: min(clamp(200px, 22vw, 320px), 40vh);
  width: var(--logo-w);
  /* the artwork is square with 26% air above and below the lettering: trim it, keep a real gap */
  margin-top: calc(var(--logo-w) * -0.26);
  margin-bottom: calc(var(--logo-w) * -0.26 + clamp(24px, 4vh, 40px));
}
div.hero__closing-logo {
  visibility: hidden;
}
.hero__static-closing {
  background: var(--color-surface-deep);
  padding-block: 96px;
}
.hero__closing--static {
  position: static;
  color: var(--color-text-inverse);
}
.hero__closing--static p {
  max-width: 14ch;
  /* room for the descenders: the gradient only paints inside the box */
  padding-bottom: 0.16em;
  background: linear-gradient(100deg, var(--color-text-inverse) 25%, var(--color-accent-inverse) 85%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.hero__cue {
  position: absolute;
  left: 50%;
  bottom: 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  translate: -50% 0;
  color: var(--color-text-inverse-muted);
  font-size: 0.75rem;
  font-weight: 500;
}
.hero__cue-line {
  width: 1px;
  height: 28px;
  background: currentColor;
  transform-origin: top;
  animation: cue 2.4s cubic-bezier(0.65, 0, 0.35, 1) infinite;
}
@keyframes cue {
  0% {
    transform: scaleY(0);
  }
  50% {
    transform: scaleY(1);
    transform-origin: top;
  }
  51% {
    transform-origin: bottom;
  }
  100% {
    transform: scaleY(0);
    transform-origin: bottom;
  }
}
@media (min-width: 768px) {
  .hero__chip {
    bottom: 56px;
  }
}
@media (max-height: 640px) {
  .hero__lead {
    display: none;
  }
}
/* Landscape phones: the stage is taller than the screen, so centre on what is visible
   between the header and the call bar */
@media (max-height: 480px) {
  .hero__closing:not(.hero__closing--static) {
    bottom: auto;
    height: 100svh;
    padding-top: var(--header-h);
    padding-bottom: 72px;
  }
}
</style>

<style>
/* Intro elements wait for the opening sequence; the failsafe shows them if JS stalls */
.js [data-intro] {
  visibility: hidden;
  animation: intro-failsafe 0s 3.2s forwards;
}
@keyframes intro-failsafe {
  to {
    visibility: visible;
  }
}
/* SplitText line masks */
.hero-line {
  padding-bottom: 0.06em;
}
/* The closing line's tight leading would clip the descenders of g and j: pad the mask, keep the spacing */
.hero-closing-line {
  padding-bottom: 0.16em;
  margin-bottom: -0.16em;
  /* Per line, because SplitText moves the lines separately. The accent is deepened to stay
     readable (3:1 for large text) on the light lacquer */
  background: linear-gradient(
    100deg,
    var(--color-text-body) 20%,
    color-mix(in srgb, var(--color-accent-hover) 78%, var(--color-text-body)) 80%
  );
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
</style>
