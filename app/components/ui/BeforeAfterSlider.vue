<script setup lang="ts">
import type { ImageAsset } from '~/types/content'
import { ease } from '~/constants/motion'

withDefaults(
  defineProps<{
    before: ImageAsset
    after: ImageAsset
    /** Dutch accessible name, e.g. "Voor en na: plafond met renovlies" */
    label: string
    sizes?: string
  }>(),
  { sizes: '100vw lg:60vw' },
)

const root = ref<HTMLElement | null>(null)
const value = ref(50)
const dragging = ref(false)
let touched = false

const clip = computed(() => `inset(0 ${100 - value.value}% 0 0)`)

function setFromPointer(clientX: number) {
  const rect = root.value?.getBoundingClientRect()
  if (!rect) return
  value.value = Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100))
}

function onPointerDown(e: PointerEvent) {
  touched = true
  dragging.value = true
  ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  setFromPointer(e.clientX)
}
function onPointerMove(e: PointerEvent) {
  if (dragging.value) setFromPointer(e.clientX)
}
function onPointerUp() {
  dragging.value = false
}

function onKey(e: KeyboardEvent) {
  const step = e.shiftKey ? 10 : 2
  const map: Record<string, number> = {
    ArrowLeft: value.value - step,
    ArrowDown: value.value - step,
    ArrowRight: value.value + step,
    ArrowUp: value.value + step,
    Home: 0,
    End: 100,
    PageDown: value.value - 10,
    PageUp: value.value + 10,
  }
  const next = map[e.key]
  if (next === undefined) return
  e.preventDefault()
  touched = true
  value.value = Math.min(100, Math.max(0, next))
}

// Motion moment 6: one self-demonstration on first view, only if nobody has dragged yet
useGsapContext(root, ({ gsap, mm }) => {
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const state = { v: 50 }
    gsap
      .timeline({
        scrollTrigger: { trigger: root.value, start: 'top 65%', once: true },
        delay: 0.4,
        onUpdate: () => {
          if (!touched) value.value = state.v
        },
      })
      .to(state, { v: 35, duration: 0.9, ease: ease.move })
      .to(state, { v: 50, duration: 0.9, ease: ease.move })
  })
})
</script>

<template>
  <div
    ref="root"
    class="ba"
    :class="{ 'is-dragging': dragging }"
    @pointerdown="onPointerDown"
    @pointermove="onPointerMove"
    @pointerup="onPointerUp"
    @pointercancel="onPointerUp"
  >
    <NuxtImg
      :src="after.src"
      :alt="after.alt"
      :width="after.width"
      :height="after.height"
      :sizes="sizes"
      loading="lazy"
      class="ba__img"
      draggable="false"
    />
    <div class="ba__before" :style="{ clipPath: clip }">
      <NuxtImg
        :src="before.src"
        :alt="before.alt"
        :width="before.width"
        :height="before.height"
        :sizes="sizes"
        loading="lazy"
        class="ba__img"
        draggable="false"
      />
    </div>

    <span class="ba__tag ba__tag--before" aria-hidden="true">Voor</span>
    <span class="ba__tag ba__tag--after" aria-hidden="true">Na</span>

    <div
      class="ba__handle"
      :style="{ left: `${value}%` }"
      role="slider"
      tabindex="0"
      :aria-label="label"
      aria-valuemin="0"
      aria-valuemax="100"
      :aria-valuenow="Math.round(value)"
      :aria-valuetext="`${Math.round(value)}% voor, ${100 - Math.round(value)}% na`"
      @keydown="onKey"
    >
      <span class="ba__grip" aria-hidden="true">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 7l-5 5 5 5M15 7l5 5-5 5" /></svg>
      </span>
    </div>
  </div>
</template>

<style scoped>
.ba {
  position: relative;
  overflow: hidden;
  touch-action: pan-y;
  user-select: none;
  cursor: ew-resize;
  background: var(--color-surface-dark);
}
.ba__img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  pointer-events: none;
}
.ba__before {
  position: absolute;
  inset: 0;
}
.ba__tag {
  position: absolute;
  top: 16px;
  padding: 6px 12px;
  border-radius: var(--radius-pill);
  background: color-mix(in srgb, var(--color-surface-deep) 60%, transparent);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  color: var(--color-text-inverse);
  font-size: 0.8125rem;
  font-weight: 500;
}
.ba__tag--before {
  left: 16px;
}
.ba__tag--after {
  right: 16px;
}
.ba__handle {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 44px;
  margin-left: -22px;
  display: grid;
  place-items: center;
  cursor: ew-resize;
}
.ba__handle::before {
  content: '';
  position: absolute;
  top: 0;
  bottom: 0;
  left: 50%;
  width: 2px;
  margin-left: -1px;
  background: var(--color-text-inverse);
}
.ba__handle:focus-visible {
  outline: 2px solid var(--color-accent-inverse);
  outline-offset: -2px;
}
.ba__grip {
  position: relative;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  background: var(--color-accent);
  color: var(--color-text-body);
  border-radius: 50%;
  transition: transform 0.3s var(--ease-out-expo);
}
.is-dragging .ba__grip {
  transform: scale(0.9);
}
.ba__grip svg {
  width: 22px;
  height: 22px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.75;
  stroke-linecap: round;
  stroke-linejoin: round;
}
</style>
