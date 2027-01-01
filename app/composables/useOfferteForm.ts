import { MAX_PHOTOS, MAX_SOURCE_BYTES } from '#shared/photos'
import { offerteSchema, type OfferteField, type OfferteInput } from '#shared/offerte'
import type { DienstId } from '~/types/content'
import { isAllowedPhoto, resizePhoto } from '~/utils/resize-photo'

type Status = 'idle' | 'sending' | 'success' | 'error'
type FieldErrors = Partial<Record<OfferteField, string>>

interface ChosenPhoto {
  id: number
  name: string
  blob: Blob
  /** Object URL for the preview */
  url: string
}
let photoId = 0

const emptyForm = (): Required<OfferteInput> => ({
  naam: '',
  telefoon: '',
  email: '',
  plaats: '',
  werk: [],
  periode: '' as OfferteInput['periode'],
  omschrijving: '',
  website: '',
})

/** Shared so a service card can pre-select the type of work before scrolling to the form. */
const form = reactive(emptyForm())

export function useOfferteForm() {
  const errors = reactive<FieldErrors>({})
  const status = ref<Status>('idle')
  const serverMessage = ref('')
  /** True when the request didn't reach René (mail or network failure): the form then offers phone and e-mail */
  const sendFailed = ref(false)
  const photos = ref<ChosenPhoto[]>([])
  const photoNotice = ref('')
  const photosBusy = ref(false)

  function fieldError(field: OfferteField): string | undefined {
    const shape = offerteSchema.shape[field]
    const result = shape.safeParse(form[field as keyof typeof form])
    return result.success ? undefined : result.error.issues[0]?.message
  }

  /** Validate on blur — and re-validate live once a field has shown an error */
  function validateField(field: OfferteField) {
    errors[field] = fieldError(field)
  }
  function revalidate(field: OfferteField) {
    if (errors[field]) validateField(field)
  }

  function selectDienst(id: DienstId) {
    if (!form.werk.includes(id)) form.werk = [...form.werk, id]
    if (errors.werk) validateField('werk')
  }

  /** Shrinks the picked photos right away and adds them to the ones already chosen */
  async function addPhotos(picked: File[]) {
    if (photosBusy.value) return
    photosBusy.value = true
    const notices = new Set<string>()
    for (const file of picked) {
      if (photos.value.length >= MAX_PHOTOS) {
        notices.add(`U kunt maximaal ${MAX_PHOTOS} foto's meesturen.`)
        break
      }
      if (!isAllowedPhoto(file)) {
        notices.add("U kunt alleen foto's meesturen (JPG, PNG of WebP).")
        continue
      }
      if (file.size > MAX_SOURCE_BYTES) {
        notices.add(`Een foto mag maximaal ${MAX_SOURCE_BYTES / 1_000_000} MB zijn.`)
        continue
      }
      try {
        const blob = await resizePhoto(file)
        photos.value.push({ id: ++photoId, name: file.name, blob, url: URL.createObjectURL(blob) })
      } catch {
        notices.add(`"${file.name}" kon niet worden gelezen. Kies een andere foto.`)
      }
    }
    photoNotice.value = [...notices].join(' ')
    photosBusy.value = false
  }

  function removePhoto(id: number) {
    const photo = photos.value.find((p) => p.id === id)
    if (!photo) return
    URL.revokeObjectURL(photo.url)
    photos.value = photos.value.filter((p) => p.id !== id)
    photoNotice.value = ''
  }

  function clearPhotos() {
    for (const p of photos.value) URL.revokeObjectURL(p.url)
    photos.value = []
  }
  onScopeDispose(clearPhotos)

  async function submit(): Promise<OfferteField | null> {
    const fields = Object.keys(offerteSchema.shape) as OfferteField[]
    for (const f of fields) errors[f] = fieldError(f)
    const firstInvalid = fields.find((f) => errors[f])
    if (firstInvalid) return firstInvalid

    status.value = 'sending'
    serverMessage.value = ''
    sendFailed.value = false
    try {
      const body = new FormData()
      body.append('data', JSON.stringify(form))
      for (const p of photos.value) body.append('foto', p.blob, 'foto.jpg')
      await $fetch('/api/offerte', { method: 'POST', body })
      status.value = 'success'
      Object.assign(form, emptyForm())
      clearPhotos()
      return null
    } catch (err) {
      status.value = 'error'
      const e = err as { statusCode?: number; data?: { data?: FieldErrors } }
      if (e.statusCode === 422 && e.data?.data) {
        for (const [k, v] of Object.entries(e.data.data)) errors[k as OfferteField] = Array.isArray(v) ? v[0] : v
      }
      sendFailed.value = e.statusCode !== 422 && e.statusCode !== 429
      serverMessage.value =
        e.statusCode === 429
          ? 'Te veel aanvragen achter elkaar. Probeer het over een paar minuten opnieuw, of bel direct.'
          : e.statusCode === 422
            ? 'Controleer de gemarkeerde velden.'
            : e.statusCode === 413 || e.statusCode === 415
              ? "De foto's konden niet worden verstuurd. Verwijder ze en probeer het opnieuw, of neem direct contact op."
              : 'Uw aanvraag is niet verstuurd. Uw gegevens staan nog in het formulier: probeer het opnieuw, of neem direct contact op.'
      return fields.find((f) => errors[f]) ?? null
    }
  }

  return { form, errors, status, serverMessage, sendFailed, photos, photoNotice, photosBusy, validateField, revalidate, selectDienst, addPhotos, removePhoto, submit }
}

