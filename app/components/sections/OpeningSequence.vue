<script setup lang="ts">
import { duration, ease, OPENING_SESSION_KEY } from '~/constants/motion'

/**
 * Motion moment 1 — openingssequentie.
 * Black screen → the logo resolves line by line → the RT travels into the header slot while
 * the name lines fade and the curtain dissolves into the hero's (equally black) first frame.
 * Full version once per session, a 400ms version on repeat visits.
 * Failsafe: if JS never runs, a CSS animation removes the curtain after 2.6s.
 */
const emit = defineEmits<{ revealed: [] }>()

const root = ref<HTMLElement | null>(null)
const curtain = ref<HTMLElement | null>(null)
const logo = ref<HTMLElement | null>(null)
const done = ref(false)

function readPlayed(): boolean {
  try {
    return sessionStorage.getItem(OPENING_SESSION_KEY) === '1'
  } catch {
    return false
  }
}
function markPlayed() {
  try {
    sessionStorage.setItem(OPENING_SESSION_KEY, '1')
  } catch {
    /* private mode — just replay next time */
  }
}

useGsapContext(root, ({ gsap, mm }) => {
  root.value?.classList.remove('is-failsafe')
  const slot = document.querySelector<HTMLElement>('[data-header-logo-slot]')
  let revealed = false
  const reveal = () => {
    if (revealed) return
    revealed = true
    emit('revealed')
  }
  const finish = () => {
    if (slot) gsap.set(slot, { autoAlpha: 1 })
    done.value = true
    markPlayed()
    reveal()
  }

  mm.add(
    { motion: '(prefers-reduced-motion: no-preference)', reduce: '(prefers-reduced-motion: reduce)' },
    (context) => {
      if (context.conditions?.reduce) {
        gsap.to(root.value, { autoAlpha: 0, duration: 0.3, onComplete: finish })
        return
      }

      const short = readPlayed()
      if (short) {
        gsap.to(root.value, { autoAlpha: 0, duration: duration.instant, ease: ease.reveal, onComplete: finish })
        return
      }

      const lines = gsap.utils.toArray<SVGGElement>('[data-logo-line]', logo.value)
      const rt = logo.value?.querySelector<SVGGElement>('[data-logo-rt]')
      if (slot) gsap.set(slot, { autoAlpha: 0 })

      const tl = gsap.timeline({ onComplete: finish })
      tl.from(logo.value, { autoAlpha: 0, duration: 0.6, ease: 'power2.out' })
        .from(logo.value, { scale: 0.94, duration: 1.3, ease: ease.cinematic }, 0)
        .from(lines, { autoAlpha: 0, y: 6, duration: 0.5, ease: ease.reveal, stagger: 0.12 }, 0.2)
        .to(lines, { autoAlpha: 0, duration: 0.3, ease: 'power1.out' }, 0.95)
        .to(curtain.value, { autoAlpha: 0, duration: 0.7, ease: 'power2.inOut' }, 1.0)
        // headline starts while the RT travels — whole sequence stays under 2s
        .call(reveal, [], 1.05)

      if (rt && slot) {
        // Move the whole mark so its RT lands exactly on the header monogram (one continuous object)
        tl.add(() => {
          const from = rt.getBoundingClientRect()
          const to = slot.getBoundingClientRect()
          const scale = to.width / from.width
          const box = logo.value!.getBoundingClientRect()
          const dx = to.left - (box.left + (from.left - box.left) * scale)
          const dy = to.top + (to.height - from.height * scale) / 2 - (box.top + (from.top - box.top) * scale)
          gsap.to(logo.value, {
            x: dx,
            y: dy,
            scale,
            transformOrigin: '0 0',
            duration: 0.75,
            ease: ease.move,
          })
        }, 1.0)
        tl.to({}, { duration: 0.75 }, 1.0)
      }
    },
  )
})
</script>

<template>
  <div v-if="!done" ref="root" class="opening is-failsafe" aria-hidden="true">
    <div ref="curtain" class="opening__curtain" />
    <div ref="logo" class="opening__logo">
      <UiLogoMark variant="mark" title="" />
    </div>
  </div>
</template>

<style scoped>
.opening {
  position: fixed;
  inset: 0;
  z-index: 60;
  pointer-events: none;
}
.opening__curtain {
  position: absolute;
  inset: 0;
  background: var(--color-surface-deep);
}
.opening__logo {
  position: absolute;
  top: 50%;
  left: 50%;
  width: min(340px, 64vw);
  translate: -50% -50%;
  color: var(--color-text-inverse);
  will-change: transform;
}
.is-failsafe {
  animation: opening-failsafe 0.4s 2.6s forwards;
}
@keyframes opening-failsafe {
  to {
    opacity: 0;
    visibility: hidden;
  }
}
@media (prefers-reduced-motion: reduce) {
  .opening {
    display: none;
  }
}
</style>
