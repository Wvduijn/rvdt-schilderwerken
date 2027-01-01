import { MAX_EDGE_PX, TARGET_PHOTO_BYTES } from '#shared/photos'

/**
 * No HEIC: most browsers can't read it. iPhones convert photos to JPG themselves when a page
 * doesn't ask for HEIC.
 */
const EXTENSIONS = /\.(jpe?g|png|webp)$/i
const TYPES = ['image/jpeg', 'image/png', 'image/webp']
export const PHOTO_ACCEPT = [...TYPES, '.jpg', '.jpeg', '.png', '.webp'].join(',')

export function isAllowedPhoto(file: Pick<File, 'name' | 'type'>): boolean {
  return EXTENSIONS.test(file.name) && (!file.type || TYPES.includes(file.type))
}

export function fitWithin(w: number, h: number, max: number): { width: number; height: number } {
  const scale = Math.min(1, max / Math.max(w, h))
  return { width: Math.max(1, Math.round(w * scale)), height: Math.max(1, Math.round(h * scale)) }
}

const toJpeg = (canvas: HTMLCanvasElement, quality: number) =>
  new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality))

/**
 * Redraws a photo as a smaller JPEG. This also drops the metadata, including the GPS location.
 * Rejects when the browser can't read the file as an image, or can't get it small enough.
 */
export async function resizePhoto(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  const canvas = document.createElement('canvas')
  try {
    Object.assign(canvas, fitWithin(bitmap.width, bitmap.height, MAX_EDGE_PX))
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('No canvas context')
    // JPEG has no transparency: without this, see-through parts of a PNG turn black
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  } finally {
    bitmap.close()
  }
  for (const quality of [0.82, 0.74, 0.66, 0.58, 0.5]) {
    const blob = await toJpeg(canvas, quality)
    if (blob?.type === 'image/jpeg' && blob.size <= TARGET_PHOTO_BYTES) return blob
  }
  throw new Error('Photo stays too large')
}
