// Turns a Higgsfield film into a scroll-scrub frame sequence.
//   node scripts/extract-frames.mjs <video> <outDir> <count> <width> <height> [tail=0] [quality=62]
//        [--tail-color=#f2f2f3] [--grade=neutral|none]
// - samples exactly <count> frames evenly across the film
// - covers to <width>×<height>, encodes WebP
// - tail: number of final frames blended progressively toward --tail-color,
//   so the last frame dissolves seamlessly into the page background
// - --grade=neutral (default) applies the v2 grade from grade.mjs; use none for films shot in the new palette
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readdirSync, rmSync, mkdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import ffmpeg from 'ffmpeg-static'
import sharp from 'sharp'
import { neutralGrade, parseArgs } from './grade.mjs'

const { flags, positional } = parseArgs(process.argv.slice(2))
const [video, outDir, countArg, wArg, hArg, tailArg = '0', qArg = '62'] = positional
if (!video || !outDir || !countArg || !wArg || !hArg) {
  console.error('usage: extract-frames.mjs <video> <outDir> <count> <width> <height> [tail] [quality] [--tail-color=#hex] [--grade=neutral|none]')
  process.exit(1)
}
const count = Number(countArg)
const width = Number(wArg)
const height = Number(hArg)
const tail = Number(tailArg)
const quality = Number(qArg)
const grade = flags.grade ?? 'neutral'
const hex = flags['tail-color']?.match(/^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i)
if (tail > 0 && !hex) {
  console.error('a tail needs --tail-color=#rrggbb')
  process.exit(1)
}
const TAIL = hex ? { r: parseInt(hex[1], 16), g: parseInt(hex[2], 16), b: parseInt(hex[3], 16) } : null


const tmp = mkdtempSync(join(tmpdir(), 'frames-'))
// Extract every source frame, then pick `count` evenly — exact count regardless of source fps
execFileSync(ffmpeg, ['-v', 'error', '-i', video, '-vsync', '0', join(tmp, '%05d.png')])
const all = readdirSync(tmp).filter((f) => f.endsWith('.png')).sort()
const picks = Array.from({ length: count }, (_, i) => all[Math.round((i * (all.length - 1)) / (count - 1))])

rmSync(outDir, { recursive: true, force: true })
mkdirSync(outDir, { recursive: true })

let bytes = 0
for (let i = 0; i < picks.length; i++) {
  const out = join(outDir, `${String(i + 1).padStart(4, '0')}.webp`)
  let img = sharp(join(tmp, picks[i])).resize(width, height, { fit: 'cover' })
  if (grade === 'neutral') img = await neutralGrade(img)
  const fromEnd = picks.length - 1 - i
  if (tail > 0 && fromEnd < tail) {
    // 0 → 1 over the tail, eased so the last frames lock onto the exact page colour
    const t = 1 - fromEnd / tail
    const amount = Math.min(1, t * t * (3 - 2 * t))
    const overlay = await sharp({
      create: { width, height, channels: 4, background: { ...TAIL, alpha: amount } },
    })
      .png()
      .toBuffer()
    img = sharp(await img.png().toBuffer()).composite([{ input: overlay }])
  }
  await img.webp({ quality, effort: 6 }).toFile(out)
  bytes += statSync(out).size
}
rmSync(tmp, { recursive: true, force: true })
console.log(`${picks.length} frames → ${outDir} (${(bytes / 1024 / 1024).toFixed(2)} MB)`)
