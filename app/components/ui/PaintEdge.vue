<script setup lang="ts">
/**
 * A dry-brush edge for a dark section, in place of rounded corners: the paint frays into
 * thin horizontal streaks, as if the brush was pulled sideways with almost no paint left.
 * Sits outside the section's top or bottom edge, in the section's own paint colour, and is
 * drawn as a repeating SVG mask so its scale stays the same at every screen width.
 * The streaks come from a seeded generator, so server and browser draw the same edge;
 * give each edge its own seed so no two look alike.
 */
const props = withDefaults(defineProps<{ side: 'top' | 'bottom'; seed?: number }>(), { seed: 7 })

/** Tile size in CSS pixels: the mask repeats horizontally at this width */
const W = 900
const H = 40

function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const r1 = (n: number) => Math.round(n * 10) / 10

/** The edge as drawn hanging down from y=0 (a bottom edge); a top edge is the same shape flipped */
function brushPath(seed: number): string {
  const rand = rng(seed)

  // A gently uneven paint line; it starts and ends at the same height so the tiles join without a seam
  const steps = 30
  const phase = rand() * Math.PI * 2
  let d = `M0 0H${W}`
  for (let i = steps; i >= 0; i--) {
    const t = (i / steps) * Math.PI * 2
    const y = 9 + 2.5 * (0.6 * Math.sin(t * 2 + phase) + 0.4 * Math.sin(t * 5 + phase * 1.7))
    d += `L${r1((i / steps) * W)} ${r1(y)}`
  }
  d += 'Z'

  // Streaks get shorter, thinner and fewer the further they are from the paint
  for (let i = 0; i < 150; i++) {
    const depth = rand() ** 1.6
    const y = 7 + depth * (H - 9)
    const len = (1 - depth) * (40 + rand() * 160) + 8
    const t = Math.max(0.6, (1 - depth) * (1.2 + rand() * 2.4))
    const x0 = rand() * W
    // tapered: blunt where the bristle touched down, sharp where it lifted off;
    // a streak running off the tile is drawn again at the start, so the repeat has no seam
    for (const dx of x0 + len > W ? [0, -W] : [0]) {
      const a = x0 + dx
      const b = a + len
      d += `M${r1(a)} ${r1(y)}Q${r1(a + len * 0.15)} ${r1(y - t)} ${r1(b)} ${r1(y)}Q${r1(a + len * 0.15)} ${r1(y + t)} ${r1(a)} ${r1(y)}Z`
    }
  }
  return d
}

const style = computed(() => {
  const flip = props.side === 'top' ? ` transform="translate(0 ${H}) scale(1 -1)"` : ''
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><path${flip} d="${brushPath(props.seed)}"/></svg>`
  return {
    '--edge-mask': `url("data:image/svg+xml,${encodeURIComponent(svg)}")`,
    '--edge-w': `${W}px`,
    '--edge-h': `${H}px`,
  }
})
</script>

<template>
  <div class="paint-edge" :class="`paint-edge--${side}`" :style="style" aria-hidden="true" />
</template>

<style scoped>
.paint-edge {
  /* a finer brush on phones */
  --edge-scale: 0.7;
  --edge-mw: calc(var(--edge-w) * var(--edge-scale));
  --edge-mh: calc(var(--edge-h) * var(--edge-scale));
  /* 2px shorter than the mask: Chromium draws a faint line along the mask's last pixel row */
  height: calc(var(--edge-mh) - 2px);
  position: absolute;
  left: 0;
  right: 0;
  z-index: 1;
  pointer-events: none;
  background: var(--paint-edge-colour, var(--color-surface-deep));
  -webkit-mask: var(--edge-mask) 0 var(--edge-y, 0) / var(--edge-mw) var(--edge-mh) repeat-x;
  mask: var(--edge-mask) 0 var(--edge-y, 0) / var(--edge-mw) var(--edge-mh) repeat-x;
}
@media (min-width: 768px) {
  .paint-edge {
    --edge-scale: 1;
  }
}
/* 1px overlap with the section, so no hairline shows between edge and section */
.paint-edge--bottom {
  top: calc(100% - 1px);
}
.paint-edge--top {
  --edge-y: 100%;
  bottom: calc(100% - 1px);
}
</style>
