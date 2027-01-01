import { MAX_PHOTO_BYTES, MAX_PHOTOS, MAX_REQUEST_BYTES } from '#shared/photos'

interface FormPart {
  name?: string
  data: Buffer
}
export interface Photo {
  filename: string
  content: Buffer
}

/** Goes by the first bytes: a file name or MIME type can claim anything */
export const isJpeg = (buf: ArrayLike<number>) => buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff

export function checkRequestSize(bytes: number) {
  if (!(bytes <= MAX_REQUEST_BYTES)) throw createError({ statusCode: 413, statusMessage: 'Aanvraag te groot.' })
}

/** The browser always sends re-encoded JPEGs, so anything else didn't come from the form */
export function collectPhotos(parts: FormPart[]): Photo[] {
  const photos = parts.filter((p) => p.name === 'foto')
  if (photos.length > MAX_PHOTOS) throw createError({ statusCode: 413, statusMessage: "Te veel foto's." })
  return photos.map(({ data }, i) => {
    if (data.length > MAX_PHOTO_BYTES) throw createError({ statusCode: 413, statusMessage: 'Foto te groot.' })
    if (!isJpeg(data)) throw createError({ statusCode: 415, statusMessage: 'Ongeldige foto.' })
    // Never the visitor's own file name
    return { filename: `foto-${i + 1}.jpg`, content: data }
  })
}

/** Request format: part `data` with the fields as JSON, plus 0 to 5 parts `foto` */
export function parseOfferteParts(parts: FormPart[] | undefined): { fields: unknown; photos: Photo[] } {
  const data = parts?.find((p) => p.name === 'data')
  let fields: unknown
  try {
    fields = JSON.parse(data?.data.toString('utf8') ?? '')
  } catch {
    throw createError({ statusCode: 422, statusMessage: 'Controleer de velden.' })
  }
  return { fields, photos: collectPhotos(parts ?? []) }
}
