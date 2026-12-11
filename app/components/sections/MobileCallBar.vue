<script setup lang="ts">
import { site } from '~/content/site'

/** Thumb-reach actions on phones, shown once the hero is passed and hidden over the form itself. */
const { compact } = useHeaderState()
const { active } = useActiveSection()
const visible = computed(() => compact.value && active.value !== 'offerte')
</script>

<template>
  <div class="callbar on-dark" :class="{ 'is-visible': visible }" :inert="!visible">
    <a :href="site.phone.href" class="callbar__call">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1" /></svg>
      Bel
    </a>
    <UiButton href="#offerte" tone="dark" class="callbar__cta">Offerte aanvragen</UiButton>
  </div>
</template>

<style scoped>
/* A floating translucent bar within thumb reach */
.callbar {
  position: fixed;
  left: 8px;
  right: 8px;
  bottom: calc(8px + env(safe-area-inset-bottom));
  z-index: 40;
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 8px;
  padding: 8px;
  border-radius: var(--radius-pill);
  background: color-mix(in srgb, var(--color-surface-dark) 78%, transparent);
  -webkit-backdrop-filter: saturate(180%) blur(20px);
  backdrop-filter: saturate(180%) blur(20px);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--color-border-hairline-inverse) 70%, transparent);
  transform: translateY(calc(100% + 24px));
  transition: transform 0.7s var(--ease-out-expo);
}
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .callbar {
    background: var(--color-surface-dark);
  }
}
.callbar.is-visible {
  transform: translateY(0);
}
.callbar__call {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 48px;
  padding: 0 20px;
  border-radius: var(--radius-pill);
  box-shadow: inset 0 0 0 1px var(--color-accent-inverse);
  color: var(--color-accent-inverse);
  font-weight: 500;
}
.callbar__call svg {
  width: 20px;
  height: 20px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.5;
  stroke-linejoin: round;
}
@media (min-width: 1024px) {
  .callbar {
    display: none;
  }
}
</style>
