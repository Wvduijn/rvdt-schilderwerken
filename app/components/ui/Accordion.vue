<script setup lang="ts">
import type { FaqItem } from '~/types/content'

const props = defineProps<{ items: FaqItem[] }>()
const open = ref<string | null>(props.items[0]?.id ?? null)

function toggle(id: string) {
  open.value = open.value === id ? null : id
}
</script>

<template>
  <div class="accordion">
    <div v-for="item in items" :key="item.id" class="accordion__item" :class="{ 'is-open': open === item.id }">
      <h3 class="accordion__heading">
        <button
          :id="`faq-btn-${item.id}`"
          type="button"
          class="accordion__trigger"
          :aria-expanded="open === item.id"
          :aria-controls="`faq-panel-${item.id}`"
          @click="toggle(item.id)"
        >
          <span>{{ item.question }}</span>
          <svg class="accordion__icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 12h14" />
            <path class="accordion__icon-v" d="M12 5v14" />
          </svg>
        </button>
      </h3>
      <div
        :id="`faq-panel-${item.id}`"
        class="accordion__panel"
        role="region"
        :aria-labelledby="`faq-btn-${item.id}`"
        :inert="open !== item.id"
      >
        <div class="accordion__inner">
          <p class="measure">{{ item.answer }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.accordion__item {
  border-top: 1px solid var(--color-border-hairline);
}
.accordion__item:last-child {
  border-bottom: 1px solid var(--color-border-hairline);
}
.accordion__heading {
  font-family: var(--font-heading);
  font-size: var(--text-lead);
  font-weight: 600;
  letter-spacing: -0.01em;
  line-height: 1.3;
}
.accordion__trigger {
  display: flex;
  width: 100%;
  min-height: 72px;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  padding: 20px 0;
  text-align: left;
  color: var(--color-text-body);
  cursor: pointer;
}
.accordion__trigger:hover {
  color: var(--color-text-muted);
}
.accordion__icon {
  flex: none;
  width: 24px;
  height: 24px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.5;
  stroke-linecap: round;
  transition: transform 0.5s var(--ease-out-expo);
}
.is-open .accordion__icon {
  transform: rotate(45deg);
}
/* Height animates via grid rows — no JS measuring */
.accordion__panel {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 0.6s cubic-bezier(0.215, 0.61, 0.355, 1);
}
.is-open .accordion__panel {
  grid-template-rows: 1fr;
}
.accordion__inner {
  overflow: hidden;
}
.accordion__inner p {
  padding-bottom: 28px;
  color: var(--color-text-muted);
}
</style>
