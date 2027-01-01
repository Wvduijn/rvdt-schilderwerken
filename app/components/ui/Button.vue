<script setup lang="ts">
import type { Tone } from '~/types/theme'

const props = withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary'
    tone?: Tone
    /** In-page anchor ("#offerte"), tel:, mailto: or external URL. Omit for a <button>. */
    href?: string
    type?: 'button' | 'submit'
    disabled?: boolean
    block?: boolean
  }>(),
  { variant: 'primary', tone: 'light', type: 'button', disabled: false, block: false },
)

const emit = defineEmits<{ click: [event: MouseEvent] }>()
const { scrollTo } = useLenis()

const isAnchor = computed(() => props.href?.startsWith('#') ?? false)
const isExternal = computed(() => /^https?:/.test(props.href ?? ''))

function onClick(event: MouseEvent) {
  emit('click', event)
  if (event.defaultPrevented || !isAnchor.value || !props.href) return
  event.preventDefault()
  scrollTo(props.href)
}
</script>

<template>
  <!-- biome-ignore lint/a11y/noStaticElementInteractions: always renders a native <a> or <button> -->
  <component
    :is="href ? 'a' : 'button'"
    :href="href"
    :type="href ? undefined : type"
    :disabled="href ? undefined : disabled"
    :target="isExternal ? '_blank' : undefined"
    :rel="isExternal ? 'noopener' : undefined"
    class="btn"
    :class="[`btn--${variant}`, `btn--${tone}`, { 'btn--block': block }]"
    @click="onClick"
  >
    <span class="btn__label"><slot /></span>
  </component>
</template>

<style scoped>
.btn {
  position: relative;
  isolation: isolate;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-height: 48px;
  padding: 0 24px;
  border-radius: var(--radius-pill);
  font-family: var(--font-body);
  font-size: 1.0625rem;
  font-weight: 500;
  letter-spacing: -0.005em;
  line-height: 1;
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
  overflow: hidden;
  transition:
    background-color 0.3s ease,
    color 0.3s ease,
    transform 0.12s ease;
  touch-action: manipulation;
}
.btn:active {
  transform: scale(0.97);
}
.btn--block {
  width: 100%;
}
.btn:disabled {
  cursor: progress;
  opacity: 0.7;
}

/* Primary: apricot pill, black label on both tones */
.btn--primary {
  background: var(--color-accent);
  color: var(--color-text-body);
}
.btn--primary:hover {
  background: var(--color-accent-hover);
}

/* Secondary: outline pill; a soft fill fades in */
.btn--secondary {
  background: transparent;
  box-shadow: inset 0 0 0 1px currentColor;
}
.btn--secondary.btn--light {
  color: var(--color-text-body);
}
.btn--secondary.btn--dark {
  color: var(--color-accent-inverse);
}
.btn--secondary::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  background: currentColor;
  opacity: 0;
  transition: opacity 0.3s ease;
}
.btn--secondary:hover::before,
.btn--secondary:focus-visible::before {
  opacity: 0.1;
}
.btn--dark:focus-visible {
  outline-color: var(--color-accent-inverse);
}
</style>
