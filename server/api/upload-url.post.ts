import { z } from 'zod'

const requestSchema = z.object({
  name: z.string().max(200),
  type: z.enum(['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif']),
  size: z.number().int().positive().max(15 * 1024 * 1024),
})

/**
 * Returns a signed PUT URL so photos go straight to object storage, never through this function.
 * Wire this to your bucket (S3 / R2 presigner). Until then it answers 501 and the form
 * tells the visitor to send photos by e-mail instead.
 */
export default defineEventHandler(async (event) => {
  const parsed = requestSchema.safeParse(await readBody(event))
  if (!parsed.success) throw createError({ statusCode: 422, statusMessage: 'Ongeldig bestand.' })
  throw createError({ statusCode: 501, statusMessage: 'Foto-upload is nog niet ingesteld.' })
})
