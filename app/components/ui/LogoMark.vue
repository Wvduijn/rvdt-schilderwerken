<script setup lang="ts">
import { logoPaths, logoViewBox, monogramViewBox } from './logo-paths'

/**
 * RT Schilderwerken logo — outlined lettering from the client's artwork (scripts/build-logo.mjs).
 * mark: lettering only · monogram: RT only · badge: lettering on a black rounded square.
 * The gap around the name line is part of the artwork, so no mask is needed.
 */
type LogoVariant = 'badge' | 'mark' | 'monogram'

const props = withDefaults(
  defineProps<{
    variant?: LogoVariant
    /** Accessible name; pass '' when the logo sits inside a labelled link */
    title?: string
  }>(),
  { variant: 'badge', title: 'RT Schilderwerken — René van der Tuijn' },
)

const showLines = computed(() => props.variant !== 'monogram')
const viewBox = computed(() => (props.variant === 'monogram' ? monogramViewBox : logoViewBox))
</script>

<template>
  <!-- biome-ignore lint/a11y/noSvgWithoutTitle: named through aria-label, or hidden when title is empty -->
  <svg
    :viewBox="viewBox"
    xmlns="http://www.w3.org/2000/svg"
    class="logo-mark"
    :class="`logo-mark--${variant}`"
    :role="title ? 'img' : undefined"
    :aria-hidden="title ? undefined : 'true'"
    :aria-label="title || undefined"
  >
    <rect v-if="variant === 'badge'" id="logo-badge" width="400" height="400" rx="88" class="logo-badge" />
    <g id="logo-rt" data-logo-rt>
      <path :d="logoPaths.rt" fill-rule="evenodd" />
    </g>
    <g v-if="showLines" id="logo-name" data-logo-line>
      <path :d="logoPaths.name" fill-rule="evenodd" />
    </g>
    <g v-if="showLines" id="logo-sub" data-logo-line>
      <path :d="logoPaths.sub" fill-rule="evenodd" />
    </g>
  </svg>
</template>

<style scoped>
.logo-mark {
  display: block;
  overflow: visible;
  color: inherit;
}
.logo-mark path {
  fill: currentColor;
}
.logo-mark--badge {
  color: var(--color-text-inverse);
}
.logo-badge {
  fill: var(--color-surface-deep);
}
</style>
