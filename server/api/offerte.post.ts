import { offerteSchema } from '#shared/offerte'
import { mailErrorDetail, sendMail } from '../utils/mail'
import { offerteConfirmation, offerteNotification } from '../utils/offerte-emails'
import { checkRequestSize, parseOfferteParts } from '../utils/photos'

const WINDOW_MS = 10 * 60 * 1000
const MAX_PER_WINDOW = 5
const hits = new Map<string, number[]>()

function rateLimited(ip: string): boolean {
  const now = Date.now()
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS)
  recent.push(now)
  hits.set(ip, recent)
  return recent.length > MAX_PER_WINDOW
}

export default defineEventHandler(async (event) => {
  // Netlify sets its own header, which a visitor can't fake
  const ip = getRequestHeader(event, 'x-nf-client-connection-ip') ?? getRequestIP(event, { xForwardedFor: true }) ?? 'unknown'
  if (rateLimited(ip)) {
    throw createError({ statusCode: 429, statusMessage: 'Te veel aanvragen. Probeer het over een paar minuten opnieuw.' })
  }

  // Refuse oversized requests before reading them; if the header is missing, check afterwards
  checkRequestSize(Number(getRequestHeader(event, 'content-length') ?? 0))
  const parts = await readMultipartFormData(event)
  checkRequestSize((parts ?? []).reduce((sum, p) => sum + p.data.length, 0))
  const { fields, photos } = parseOfferteParts(parts)
  const parsed = offerteSchema.safeParse(fields)
  if (!parsed.success) {
    throw createError({ statusCode: 422, statusMessage: 'Controleer de velden.', data: parsed.error.flatten().fieldErrors })
  }

  const data = parsed.data
  // Honeypot filled: pretend success, send nothing
  if (data.website) return { ok: true }

  const config = useRuntimeConfig(event)
  const siteUrl = config.public.siteUrl
  const notification = offerteNotification(data, siteUrl, photos.length)

  if (!config.mailApiKey) {
    // No provider configured (local dev): log instead of sending
    console.info('[offerte] mail provider not configured, request:\n' + notification.text)
    return { ok: true }
  }

  // 1. The lead itself. If this fails the visitor must know, so they can call instead.
  try {
    await sendMail(config.mailApiKey, {
      from: config.mailFrom,
      to: config.mailTo,
      replyTo: data.email,
      ...notification,
      attachments: photos.length ? photos : undefined,
    })
  } catch (err) {
    // Log the full request so the lead can still be recovered from the host logs
    console.error(`[offerte] notification failed (${mailErrorDetail(err)}), request:\n` + notification.text)
    throw createError({ statusCode: 502, statusMessage: 'Versturen mislukt.', data: { reason: 'mail' } })
  }

  // 2. Confirmation to the visitor. Nice to have: the lead is already safe, so never fail the request on it.
  try {
    await sendMail(config.mailApiKey, {
      from: config.mailFrom,
      to: data.email,
      replyTo: config.mailTo,
      ...offerteConfirmation(data, siteUrl),
    })
  } catch (err) {
    console.warn(`[offerte] confirmation to ${data.email} failed (${mailErrorDetail(err)})`)
  }

  return { ok: true }
})
