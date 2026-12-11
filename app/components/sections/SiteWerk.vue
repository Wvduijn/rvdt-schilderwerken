<script setup lang="ts">
import { werk } from '~/content/werk'
import { site } from '~/content/site'
import { duration, ease, stagger } from '~/constants/motion'

const root = ref<HTMLElement | null>(null)
const track = ref<HTMLElement | null>(null)
const bar = ref<HTMLElement | null>(null)
const atStart = ref(true)
const atEnd = ref(false)
useReveal(root)

function step(dir: 1 | -1) {
  const el = track.value
  const first = el?.querySelector<HTMLElement>('[data-shot]')
  if (!el || !first) return
  const gap = Number.parseFloat(getComputedStyle(el).columnGap) || 0
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  el.scrollBy({ left: dir * (first.offsetWidth + gap), behavior: reduce ? 'auto' : 'smooth' })
}

function sync() {
  const el = track.value
  if (!el) return
  const max = el.scrollWidth - el.clientWidth
  const p = max > 0 ? el.scrollLeft / max : 0
  atStart.value = el.scrollLeft <= 2
  atEnd.value = el.scrollLeft >= max - 2
  // the thumb is as wide as the visible share of the track and travels the rest
  const share = max > 0 ? el.clientWidth / el.scrollWidth : 1
  if (bar.value) bar.value.style.transform = `translateX(${(p * (1 - share) * 100) / share}%) scaleX(1)`
  if (bar.value) bar.value.style.width = `${share * 100}%`
}

onMounted(() => {
  sync()
  window.addEventListener('resize', sync)
  onBeforeUnmount(() => window.removeEventListener('resize', sync))
})

useGsapContext(root, (kit) => {
  const { gsap, mm } = kit
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    // Motion moment 5 — the gallery glides in from the right, each tile's real colour filling its chip
    const shots = gsap.utils.toArray<HTMLElement>('[data-shot]', root.value)
    const fills = shots.map((s) => s.querySelector<HTMLElement>('[data-chip-fill]')).filter((f): f is HTMLElement => !!f)
    gsap.set(fills, { scaleX: 0 })
    gsap
      .timeline({ scrollTrigger: { trigger: track.value, start: 'top 82%', once: true } })
      .from(shots, { autoAlpha: 0, x: 120, duration: 1.4, ease: ease.cinematic, stagger: 0.09, clearProps: 'transform' })
      .add(fillChips(gsap, fills), 0.5)
  })
  // On wide screens the whole gallery drifts sideways a little while the section crosses the screen
  mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
    gsap.fromTo(
      '[data-drift]',
      { x: 90 },
      { x: -90, ease: 'none', scrollTrigger: { trigger: root.value, start: 'top bottom', end: 'bottom top', scrub: 0.6 } },
    )
  })
})
</script>

<template>
  <section id="werk" ref="root" class="werk section-y on-dark" data-header-tone="dark" aria-labelledby="werk-title">
    <UiPaintEdge side="top" :seed="3" />
    <UiPaintEdge side="bottom" :seed="11" />
    <div class="container-site">
      <header class="werk__head">
        <div>
          <p data-reveal class="eyebrow werk__eyebrow">Werk</p>
          <h2 id="werk-title" data-reveal-lines class="werk__title">Van dichtbij bekeken</h2>
        </div>
        <p data-reveal class="werk__intro">
          Een kleine selectie, met de echte kleur die erop zit. Het verschil zie je pas als je dichtbij komt.
        </p>
      </header>
    </div>

    <div data-drift class="werk__drift">
    <ul ref="track" class="werk__track" tabindex="-1" @scroll.passive="sync">
      <li v-for="item in werk" :key="item.id" data-shot class="shot" :class="`shot--${item.layout}`">
        <figure class="shot__figure">
          <div class="shot__media tile">
            <UiBeforeAfterSlider
              v-if="item.kind === 'voor-na'"
              :before="item.before"
              :after="item.after"
              :label="`Voor en na: ${item.caption.split(' · ')[0]!.toLowerCase()}`"
              sizes="82vw lg:50vw"
              class="shot__img"
            />
            <NuxtImg
              v-else
              :src="item.image.src"
              :alt="item.image.alt"
              :width="item.image.width"
              :height="item.image.height"
              sizes="82vw md:50vw lg:40vw"
              loading="lazy"
              class="shot__img"
            />
          </div>
          <figcaption class="shot__caption">
            <span class="shot__text">{{ item.caption }}</span>
            <UiPaintChip :colour="item.colour" tone="dark" />
          </figcaption>
        </figure>
      </li>
    </ul>
    </div>

    <div class="container-site werk__foot">
      <div class="werk__progress" aria-hidden="true"><span ref="bar" class="werk__bar" /></div>
      <div class="werk__controls">
        <button type="button" class="werk__btn" aria-label="Vorige" :disabled="atStart" @click="step(-1)">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        </button>
        <button type="button" class="werk__btn" aria-label="Volgende" :disabled="atEnd" @click="step(1)">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
        </button>
      </div>
    </div>

    <p class="container-site werk__more">
      <a :href="site.instagram.url" target="_blank" rel="noopener" class="werk__insta link-underline">
        Meer werk volgen op Instagram
        <span class="werk__handle">{{ site.instagram.handle }}</span>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8" /></svg>
        <span class="sr-only">(opent in een nieuw tabblad)</span>
      </a>
    </p>
  </section>
</template>

<style scoped>
.werk {
  --gutter: 16px;
  position: relative;
  background: var(--color-surface-deep);
  color: var(--color-text-inverse);
  /* clip sideways only: the painted edges hang out above and below */
  overflow-x: clip;
}
.werk__head {
  display: grid;
  gap: 20px;
  margin-bottom: clamp(40px, 6vh, 72px);
}
.werk__eyebrow {
  color: var(--color-accent-warm);
  margin-bottom: 12px;
}
.werk__title {
  font-size: var(--text-h2);
  line-height: var(--text-h2--line-height);
  letter-spacing: var(--text-h2--letter-spacing);
}
.werk__intro {
  max-width: 40ch;
  font-size: var(--text-lead);
  line-height: var(--text-lead--line-height);
  letter-spacing: var(--text-lead--letter-spacing);
  color: var(--color-text-inverse-muted);
}

/* The track bleeds to the right edge; its first tile lines up with the container */
.werk__track {
  display: flex;
  gap: 16px;
  padding-inline: max(var(--gutter), calc((100vw - var(--container-site)) / 2 + var(--gutter)));
  scroll-padding-inline: max(var(--gutter), calc((100vw - var(--container-site)) / 2 + var(--gutter)));
  overflow-x: auto;
  overscroll-behavior-x: contain;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;
}
.werk__track::-webkit-scrollbar {
  display: none;
}
.werk__drift {
  will-change: transform;
}
.shot {
  flex: none;
  width: 82vw;
  scroll-snap-align: start;
}
.shot__figure {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.shot__media {
  position: relative;
  aspect-ratio: 4 / 5;
  background: var(--color-surface-dark);
}
.shot__img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.shot__caption {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-inline: 4px;
}
.shot__text {
  font-weight: 500;
  color: var(--color-text-inverse);
}

.werk__foot {
  display: flex;
  align-items: center;
  gap: 24px;
  margin-top: 40px;
}
.werk__progress {
  flex: 1;
  height: 2px;
  border-radius: 2px;
  background: var(--color-border-hairline-inverse);
  overflow: hidden;
}
.werk__bar {
  display: block;
  width: 30%;
  height: 100%;
  border-radius: 2px;
  background: var(--color-accent);
  transform-origin: left center;
  will-change: transform;
}
.werk__controls {
  display: flex;
  gap: 12px;
}
.werk__btn {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: var(--color-surface-dark);
  color: var(--color-text-inverse);
  cursor: pointer;
  transition:
    background-color 0.3s ease,
    color 0.3s ease,
    opacity 0.3s ease,
    transform 0.12s ease;
}
.werk__btn:hover:not(:disabled) {
  background: var(--color-accent);
  color: var(--color-text-body);
}
.werk__btn:active:not(:disabled) {
  transform: scale(0.94);
}
.werk__btn:disabled {
  opacity: 0.35;
  cursor: default;
}
.werk__btn svg {
  width: 20px;
  height: 20px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.75;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.werk__more {
  margin-top: 56px;
}
.werk__insta {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0 10px;
  font-size: var(--text-lead);
  font-weight: 500;
  line-height: 1.3;
  color: var(--color-accent-inverse);
}
.werk__handle {
  font-size: var(--text-small);
  font-weight: 400;
  color: var(--color-text-inverse-muted);
}
.werk__insta svg {
  width: 18px;
  height: 18px;
  align-self: center;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.75;
  stroke-linecap: round;
  stroke-linejoin: round;
}

@media (min-width: 768px) {
  .werk {
    --gutter: 32px;
  }
  .werk__head {
    grid-template-columns: 1fr 1fr;
    align-items: end;
  }
  .werk__track {
    gap: 24px;
  }
  /* one shared height; each tile keeps its own proportions */
  .shot {
    width: auto;
  }
  .shot__media {
    height: clamp(340px, 58vh, 620px);
  }
  .shot--wide .shot__media {
    aspect-ratio: 4 / 3;
  }
  .shot--tall .shot__media {
    aspect-ratio: 4 / 5;
  }
  .shot--square .shot__media {
    aspect-ratio: 1 / 1;
  }
}
@media (min-width: 1280px) {
  .werk {
    --gutter: 48px;
  }
}
</style>
