<script setup lang="ts">
import { stappen } from '~/content/werkwijze'
import { media } from '~/constants/motion'

const root = ref<HTMLElement | null>(null)
const current = ref(0)
useReveal(root)

// Motion moment 6 — the title stays put while the five steps pass; a line fills as you go
useGsapContext(root, ({ gsap, ScrollTrigger, mm }) => {
  mm.add(media.motionOk, () => {

    const list = root.value?.querySelector<HTMLElement>('[data-steps]')
    const fill = root.value?.querySelector<HTMLElement>('[data-line-fill]')
    const steps = gsap.utils.toArray<HTMLElement>('[data-step]', root.value)
    if (!list || !fill) return

    root.value?.classList.add('is-tracking')
    gsap.fromTo(
      fill,
      { scaleY: 0 },
      { scaleY: 1, ease: 'none', scrollTrigger: { trigger: list, start: 'top 60%', end: 'bottom 60%', scrub: 0.4 } },
    )
    // Position-based, so a fast fling or an anchor jump can never leave the wrong step lit
    const sync = () => {
      const mark = window.innerHeight * 0.6
      let last = 0
      steps.forEach((step, i) => {
        if (step.getBoundingClientRect().top <= mark) last = i
      })
      if (current.value !== last) current.value = last
    }
    ScrollTrigger.create({ trigger: list, start: 'top bottom', end: 'bottom top', onUpdate: sync, onRefresh: sync })
    sync()
    return () => root.value?.classList.remove('is-tracking')
  })
})
</script>

<template>
  <section id="werkwijze" ref="root" class="werkwijze section-y" data-header-tone="light" aria-labelledby="werkwijze-title">
    <div class="werkwijze__grid container-site">
      <header class="werkwijze__head">
        <p data-reveal class="eyebrow werkwijze__eyebrow">Werkwijze</p>
        <h2 id="werkwijze-title" data-reveal-lines class="werkwijze__title">Zo gaat het, van eerste telefoontje tot oplevering</h2>
        <p class="werkwijze__count" aria-hidden="true">
          <span class="werkwijze__count-now">{{ stappen[current]?.number }}</span>
          <span class="werkwijze__count-of">/ {{ stappen[stappen.length - 1]?.number }}</span>
        </p>
      </header>

      <div data-steps class="steps">
        <span class="steps__line" aria-hidden="true"><span data-line-fill class="steps__fill" /></span>
        <ol class="steps__list">
          <li
            v-for="(s, i) in stappen"
            :key="s.number"
            data-step
            class="step"
            :class="{ 'is-current': i === current, 'is-done': i < current }"
          >
            <span class="step__num" aria-hidden="true">{{ s.number }}</span>
            <div>
              <h3 class="step__title">{{ s.title }}</h3>
              <p class="step__text">{{ s.text }}</p>
            </div>
          </li>
        </ol>
      </div>
    </div>
  </section>
</template>

<style scoped>
.werkwijze {
  background: var(--color-surface-page);
}
.werkwijze__grid {
  display: grid;
  gap: 48px;
}
.werkwijze__eyebrow {
  color: var(--color-text-muted);
  margin-bottom: 12px;
}
.werkwijze__title {
  max-width: 16ch;
  font-size: var(--text-h2);
  line-height: var(--text-h2--line-height);
  letter-spacing: var(--text-h2--letter-spacing);
}
.werkwijze__count {
  display: none;
}
.steps {
  position: relative;
  padding-left: 28px;
}
.steps__line {
  position: absolute;
  left: 0;
  top: 8px;
  bottom: 8px;
  width: 2px;
  border-radius: 2px;
  background: var(--color-border-hairline);
  overflow: hidden;
}
.steps__fill {
  display: block;
  width: 100%;
  height: 100%;
  background: var(--color-accent);
  transform-origin: top center;
}
.steps__list {
  display: grid;
  gap: clamp(40px, 7vh, 72px);
}
.step {
  display: grid;
  gap: 12px;
  transition: opacity 0.6s ease;
}
.step__num {
  font-family: var(--font-heading);
  font-weight: 600;
  font-size: var(--text-numeral);
  line-height: var(--text-numeral--line-height);
  letter-spacing: var(--text-numeral--letter-spacing);
  font-variant-numeric: tabular-nums lining-nums;
  color: var(--color-text-body);
}
.step__title {
  font-size: var(--text-h3);
  line-height: var(--text-h3--line-height);
  letter-spacing: var(--text-h3--letter-spacing);
}
.step__text {
  margin-top: 8px;
  max-width: 38ch;
  font-size: var(--text-lead);
  line-height: var(--text-lead--line-height);
  color: var(--color-text-muted);
}
/* Only while JS is tracking the scroll: steps ahead wait dimmed, the current one is full strength */
.is-tracking .step {
  opacity: 0.28;
}
.is-tracking .step.is-current,
.is-tracking .step.is-done {
  opacity: 1;
}

@media (min-width: 1024px) {
  .werkwijze__grid {
    grid-template-columns: 5fr 6fr;
    gap: 96px;
  }
  .werkwijze__head {
    position: sticky;
    top: calc(var(--header-h) + 64px);
    align-self: start;
  }
  .werkwijze__count {
    display: flex;
    align-items: baseline;
    gap: 10px;
    margin-top: 48px;
    font-variant-numeric: tabular-nums lining-nums;
  }
  .is-tracking .werkwijze__count-now {
    font-weight: 600;
    font-size: var(--text-h3);
    color: var(--color-text-body);
  }
  .werkwijze__count-now {
    display: none;
  }
  .is-tracking .werkwijze__count-now {
    display: inline;
  }
  .werkwijze__count-of {
    display: none;
    color: var(--color-text-muted);
  }
  .is-tracking .werkwijze__count-of {
    display: inline;
  }
  .steps {
    padding-left: 48px;
  }
  .step {
    grid-template-columns: 140px 1fr;
    align-items: start;
    gap: 24px;
  }
  .step__title {
    padding-top: 0.35em;
  }
}
</style>
