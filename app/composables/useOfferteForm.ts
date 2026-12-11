import { offerteSchema, type OfferteField, type OfferteInput } from '#shared/offerte'
import type { DienstId } from '~/types/content'

type Status = 'idle' | 'sending' | 'success' | 'error'
type FieldErrors = Partial<Record<OfferteField, string>>

const MAX_FILES = 8
const MAX_BYTES = 15 * 1024 * 1024

const emptyForm = (): Required<Omit<OfferteInput, 'fotos'>> => ({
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
  const files = ref<File[]>([])
  const fileNotice = ref('')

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

  function setFiles(list: FileList | null) {
    fileNotice.value = ''
    const picked = Array.from(list ?? [])
    const tooBig = picked.filter((f) => f.size > MAX_BYTES)
    files.value = picked.filter((f) => f.size <= MAX_BYTES).slice(0, MAX_FILES)
    if (tooBig.length) fileNotice.value = `${tooBig.length} foto('s) zijn groter dan 15 MB en worden niet meegestuurd.`
    else if (picked.length > MAX_FILES) fileNotice.value = `U kunt maximaal ${MAX_FILES} foto's meesturen.`
  }

  /** Photos go straight to object storage via a signed URL; the form only sends the keys. */
  async function uploadFiles(): Promise<string[]> {
    const keys: string[] = []
    for (const file of files.value) {
      try {
        const { url, key } = await $fetch<{ url: string; key: string }>('/api/upload-url', {
          method: 'POST',
          body: { name: file.name, type: file.type, size: file.size },
        })
        await fetch(url, { method: 'PUT', body: file, headers: { 'Content-Type': file.type } })
        keys.push(key)
      } catch {
        fileNotice.value = "De foto's konden niet worden meegestuurd. Uw aanvraag komt wel aan; René vraagt de foto's daarna zelf op."
        break
      }
    }
    return keys
  }

  async function submit(): Promise<OfferteField | null> {
    const fields = Object.keys(offerteSchema.shape) as OfferteField[]
    fields.forEach((f) => (errors[f] = fieldError(f)))
    const firstInvalid = fields.find((f) => errors[f])
    if (firstInvalid) return firstInvalid

    status.value = 'sending'
    serverMessage.value = ''
    sendFailed.value = false
    try {
      const fotos = files.value.length ? await uploadFiles() : []
      await $fetch('/api/offerte', { method: 'POST', body: { ...form, fotos } })
      status.value = 'success'
      Object.assign(form, emptyForm())
      files.value = []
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
            : 'Uw aanvraag is niet verstuurd. Uw gegevens staan nog in het formulier: probeer het opnieuw, of neem direct contact op.'
      return fields.find((f) => errors[f]) ?? null
    }
  }

  return { form, errors, status, serverMessage, sendFailed, files, fileNotice, validateField, revalidate, selectDienst, setFiles, submit }
}

