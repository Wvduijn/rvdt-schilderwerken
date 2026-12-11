// Email header logo (PNG — Gmail/Outlook don't render SVG). Run build-logo.mjs first.
// Platinum lettering baked onto black so dark-mode clients can't invert it into nothing.
import sharp from 'sharp'
import { readFileSync, mkdirSync } from 'node:fs'

const { paths } = JSON.parse(readFileSync('scripts/.logo-paths.json', 'utf8'))
const SIZE = 1200
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}" viewBox="0 0 400 400"><rect width="400" height="400" fill="#000000"/><path fill="#f2f2f3" fill-rule="evenodd" d="${paths.rt}${paths.name}${paths.sub}"/></svg>`

mkdirSync('public/email', { recursive: true })
// Trim to the lettering, then resize to 2x the 168px display width with even black padding
const trimmed = await sharp(Buffer.from(svg)).trim({ background: '#000000', threshold: 10 }).png().toBuffer()
await sharp(trimmed)
  .resize({ width: 336 })
  .extend({ top: 8, bottom: 8, left: 8, right: 8, background: '#000000' })
  .png({ compressionLevel: 9, palette: true })
  .toFile('public/email/logo.png')
  .then((i) => console.log('email logo', i.width + 'x' + i.height, i.size + ' bytes'))
