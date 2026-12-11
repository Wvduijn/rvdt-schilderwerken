// Favicon, apple-touch-icon and OG image from the outlined logo (run build-logo.mjs first).
import sharp from 'sharp'
import { readFileSync, writeFileSync } from 'node:fs'

const { paths, monogramViewBox } = JSON.parse(readFileSync('scripts/.logo-paths.json', 'utf8'))
const BLACK = '#000000'
const PLATINUM = '#f2f2f3'
const [mx, my, mw, mh] = monogramViewBox.split(' ').map(Number)

/** Monogram centred in a square of `size`, taking `fill` of the width */
const monogram = (size, fill, radius) => {
  const scale = (size * fill) / mw
  const x = (size - mw * scale) / 2 - mx * scale
  const y = (size - mh * scale) / 2 - my * scale
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><rect width="${size}" height="${size}" rx="${radius}" fill="${BLACK}"/><path transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${scale.toFixed(4)})" fill="${PLATINUM}" fill-rule="evenodd" d="${paths.rt}"/></svg>`
}
const mark = (size) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 400 400"><path fill="${PLATINUM}" fill-rule="evenodd" d="${paths.rt}${paths.name}${paths.sub}"/></svg>`

writeFileSync('public/favicon.svg', monogram(64, 0.72, 14).replace(' width="64" height="64"', ''))
await sharp(Buffer.from(monogram(180, 0.7, 0))).png().toFile('public/apple-touch-icon.png')
await sharp({ create: { width: 1200, height: 630, channels: 3, background: BLACK } })
  .composite([{ input: Buffer.from(mark(520)), top: 55, left: 340 }])
  .jpeg({ quality: 88, mozjpeg: true })
  .toFile('public/og-image.jpg')
console.log('icons done')
