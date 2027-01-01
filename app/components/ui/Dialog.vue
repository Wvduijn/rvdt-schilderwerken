<script setup lang="ts">
/** Native <dialog>: focus moves in, Escape closes, focus returns to the trigger, Lenis paused while open. */
const props = defineProps<{ id: string; open: boolean; title: string; subtitle?: string }>()
const emit = defineEmits<{ close: [] }>()

const dialog = ref<HTMLDialogElement | null>(null)
const { stop, start } = useLenis()
let returnFocus: HTMLElement | null = null

watch(
  () => props.open,
  (open) => {
    const el = dialog.value
    if (!el) return
    if (open && !el.open) {
      returnFocus = document.activeElement as HTMLElement | null
      el.showModal()
      stop()
    } else if (!open && el.open) {
      el.close()
    }
  },
)

function onClose() {
  start()
  returnFocus?.focus()
  emit('close')
}

function onBackdrop(event: MouseEvent) {
  if (event.target === dialog.value) emit('close')
}
</script>

<template>
  <!-- biome-ignore lint/a11y/useKeyWithClickEvents: the click only closes on the backdrop; Escape does the same through the cancel event -->
  <dialog
    ref="dialog"
    class="dialog"
    :aria-labelledby="`${id}-title`"
    @close="onClose"
    @cancel.prevent="emit('close')"
    @click="onBackdrop"
  >
    <div class="dialog__panel" data-lenis-prevent>
      <header class="dialog__header">
        <div>
          <h2 :id="`${id}-title`" class="dialog__title">{{ title }}</h2>
          <p v-if="subtitle" class="dialog__subtitle">{{ subtitle }}</p>
        </div>
        <button type="button" class="dialog__close" autofocus @click="emit('close')">
          <span class="sr-only">Sluiten</span>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
      </header>
      <div class="dialog__body">
        <slot />
      </div>
    </div>
  </dialog>
</template>

<style scoped>
.dialog {
  width: min(720px, calc(100vw - 32px));
  max-height: min(86dvh, 900px);
  margin: auto;
  padding: 0;
  border: 0;
  border-radius: var(--radius-dialog);
  background: var(--color-surface-page);
  color: var(--color-text-body);
}
.dialog::backdrop {
  background: color-mix(in srgb, var(--color-surface-deep) 60%, transparent);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
}
.dialog[open] {
  animation: dialog-in 0.5s var(--ease-out-expo);
}
@keyframes dialog-in {
  from {
    opacity: 0;
    transform: translateY(16px) scale(0.98);
  }
}
.dialog__panel {
  max-height: inherit;
  overflow-y: auto;
  overscroll-behavior: contain;
}
.dialog__header {
  position: sticky;
  top: 0;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding: 24px 24px 16px;
  background: var(--color-surface-page);
  border-bottom: 1px solid var(--color-border-hairline);
}
.dialog__title {
  font-size: var(--text-h3);
  line-height: 1.2;
  letter-spacing: -0.015em;
}
.dialog__subtitle {
  margin-top: 4px;
  font-size: var(--text-small);
  color: var(--color-text-muted);
}
.dialog__close {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  flex: none;
  color: var(--color-text-body);
  border-radius: 50%;
  background: var(--color-surface-alt);
  cursor: pointer;
}
.dialog__close svg {
  width: 24px;
  height: 24px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.5;
  stroke-linecap: round;
}
.dialog__body {
  padding: 24px;
}
@media (min-width: 768px) {
  .dialog__header,
  .dialog__body {
    padding-inline: 40px;
  }
}
</style>
