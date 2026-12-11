// Turns the raw Higgsfield PNGs in assets-raw/ into web-ready sources in public/img.
// @nuxt/image derives AVIF/WebP + responsive widths from these at build time.
//   node scripts/process-images.mjs [--grade=neutral|none] [--only=<name prefix>]
// --grade=neutral (default) applies the v2 grade from grade.mjs; use none for assets shot in the new palette.
import sharp from 'sharp'
import { readdir, mkdir } from 'node:fs/promises'
import { join, parse } from 'node:path'
import { neutralGrade, parseArgs } from './grade.mjs'

const SRC = 'assets-raw'
const OUT = 'public/img'
const MAX = { hero: 2400, baan: 2400, glans: 2400, werk: 1600, dienst: 1600 }
const { flags } = parseArgs(process.argv.slice(2))
const grade = flags.grade ?? 'neutral'

await mkdir(OUT, { recursive: true })
for (const file of await readdir(SRC)) {
  if (!file.endsWith('.png')) continue
  const { name } = parse(file)
  if (flags.only && !name.startsWith(flags.only)) continue
  const kind = name.split('-')[0]
  const max = MAX[kind] ?? 1600
  let img = sharp(join(SRC, file)).resize({ width: max, height: max, fit: 'inside', withoutEnlargement: true })
  if (grade === 'neutral') img = await neutralGrade(img)
  const info = await img
    .jpeg({ quality: 86, mozjpeg: true, chromaSubsampling: '4:4:4' })
    .toFile(join(OUT, `${name}.jpg`))
  console.log(`${name}.jpg ${info.width}x${info.height} ${(info.size / 1024).toFixed(0)}KB`)
}
