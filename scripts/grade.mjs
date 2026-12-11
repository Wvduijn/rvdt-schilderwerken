// The v2 grade: takes the navy cast of the first asset set to neutral black, keeps the warm highlights.
// - shadows are desaturated completely (so the old navy #070024 becomes a neutral near-black)
// - anything cooler than neutral (blue above red and green) is pulled to grey at every brightness
// - warm mid-tones and highlights keep 85% of their saturation
// Run directly for a self-check: node scripts/grade.mjs
import sharp from 'sharp'
import { fileURLToPath } from 'node:url'

const smooth = (x, a, b) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

export function gradePixels(data, channels) {
  for (let i = 0; i < data.length; i += channels) {
    const r = data[i]
    const g = data[i + 1]
    const b = data[i + 2]
    const y = 0.2126 * r + 0.7152 * g + 0.0722 * b
    let sat = 0.85 * smooth(y, 16, 96)
    const warmest = Math.max(r, g)
    if (b > warmest) sat *= 1 - Math.min(1, ((b - warmest) / (b + 1)) * 3)
    data[i] = Math.round(y + (r - y) * sat)
    data[i + 1] = Math.round(y + (g - y) * sat)
    data[i + 2] = Math.round(y + (b - y) * sat)
  }
  return data
}

/** @param {sharp.Sharp} img @returns {Promise<sharp.Sharp>} */
export async function neutralGrade(img) {
  const { data, info } = await img.removeAlpha().raw().toBuffer({ resolveWithObject: true })
  gradePixels(data, info.channels)
  return sharp(data, { raw: { width: info.width, height: info.height, channels: info.channels } })
}

/** Reads --name=value flags; everything else stays positional */
export function parseArgs(argv) {
  const flags = {}
  const positional = []
  for (const a of argv) {
    const m = a.match(/^--([\w-]+)=(.*)$/)
    if (m) flags[m[1]] = m[2]
    else positional.push(a)
  }
  return { flags, positional }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = gradePixels(Uint8Array.from([7, 0, 36, 230, 200, 160]), 3)
  const [nr, ng, nb, hr, hg, hb] = out
  const neutral = Math.max(nr, ng, nb) - Math.min(nr, ng, nb) <= 3 && Math.max(nr, ng, nb) < 12
  const warm = hr > hg && hg > hb
  if (!neutral || !warm) {
    console.error('grade FAILED', [...out])
    process.exit(1)
  }
  console.log('grade ok', [...out])
}
