<script setup lang="ts">
import type { PaintColour } from '~/types/content'
import type { Tone } from '~/types/theme'

/**
 * The signature element: the real paint colour of the job, as a paint-card square.
 * The fill grows 0 → 100% via the shared chip timeline (usePaintChips) — `data-chip-fill`.
 */
withDefaults(
  defineProps<{
    colour: PaintColour
    tone?: Tone
    size?: 'inline' | 'tile'
  }>(),
  { tone: 'light', size: 'inline' },
)
</script>

<template>
  <span class="chip" :class="[`chip--${tone}`, `chip--${size}`]">
    <span class="chip__swatch" aria-hidden="true">
      <span class="chip__fill" data-chip-fill :style="{ backgroundColor: colour.hex }" />
    </span>
    <span class="chip__label">
      {{ colour.code }}<template v-if="colour.name"> · {{ colour.name }}</template>
    </span>
  </span>
</template>

<style scoped>
.chip {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 0.8125rem;
  line-height: 1.3;
  font-weight: 500;
  letter-spacing: 0;
  font-variant-numeric: tabular-nums;
}
.chip--light {
  color: var(--color-text-muted);
}
.chip--dark {
  color: var(--color-text-inverse-muted);
}
.chip__swatch {
  position: relative;
  flex: none;
  width: 14px;
  height: 14px;
  border: 1px solid var(--color-border-hairline);
  border-radius: var(--radius-chip);
  overflow: hidden;
}
.chip--tile .chip__swatch {
  width: 24px;
  height: 24px;
}
.chip--dark .chip__swatch {
  border-color: var(--color-border-hairline-inverse);
}
.chip__fill {
  position: absolute;
  inset: 0;
  transform-origin: left center;
}
</style>
