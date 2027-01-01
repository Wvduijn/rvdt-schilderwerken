<script setup lang="ts">
import type { OfferteField } from '#shared/offerte'
import { MAX_PHOTOS, MAX_SOURCE_BYTES } from '#shared/photos'
import { periodes, periodeLabels } from '#shared/offerte'
import { diensten } from '~/content/diensten'
import { site } from '~/content/site'
import { duration, ease, scrub } from '~/constants/motion'
import { PHOTO_ACCEPT } from '~/utils/resize-photo'

const {
  form,
  errors,
  status,
  serverMessage,
  sendFailed,
  photos,
  photoNotice,
  photosBusy,
  validateField,
  revalidate,
  addPhotos,
  removePhoto,
  submit,
} = useOfferteForm()

const root = ref<HTMLElement | null>(null)
const success = ref<HTMLElement | null>(null)
const photoInput = ref<HTMLInputElement | null>(null)

const photoStatus = computed(() => {
  if (photosBusy.value) return "Foto's voorbereiden…"
  const n = photos.value.length
  return n ? `${n} foto${n > 1 ? "'s" : ''} gekozen` : 'Geen foto gekozen'
})

const describedBy = (field: OfferteField, hint?: string) =>
  [hint, errors[field] ? `err-${field}` : undefined].filter(Boolean).join(' ') || undefined

async function onSubmit() {
  const invalid = await submit()
  if (invalid) {
    await nextTick()
    const target =
      invalid === 'werk'
        ? root.value?.querySelector<HTMLElement>('input[name="werk"]')
        : root.value?.querySelector<HTMLElement>(`#f-${invalid}`)
    target?.focus()
    return
  }
  if (status.value === 'success') {
    await nextTick()
    success.value?.focus()
  }
}

function onFiles(e: Event) {
  const input = e.target as HTMLInputElement
  addPhotos(Array.from(input.files ?? []))
  // so the same photo can be picked again after removing it
  input.value = ''
}

function onRemovePhoto(id: number) {
  removePhoto(id)
  photoInput.value?.focus({ preventScroll: true })
}

// Motion moment 8 — the quote block is laid over the previous section like a fresh coat
useGsapContext(root, ({ gsap, mm }) => {
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const prev = root.value?.previousElementSibling?.firstElementChild
    if (prev) {
      gsap.to(prev, {
        // Fixed drift (not yPercent) so the room reserved under the FAQ stays predictable
        y: 48,
        ease: 'none',
        scrollTrigger: { trigger: root.value, start: 'top bottom', end: 'top 20%', scrub },
      })
    }
    const SplitText = useNuxtApp().$SplitText as typeof import('gsap/SplitText').SplitText
    const title = root.value?.querySelector<HTMLElement>('[data-offerte-title]')
    if (title) {
      SplitText.create(title, {
        type: 'lines',
        mask: 'lines',
        autoSplit: true,
        onSplit: (self) =>
          gsap.from(self.lines, {
            yPercent: 110,
            duration: duration.long,
            ease: ease.cinematic,
            stagger: 0.1,
            scrollTrigger: { trigger: root.value, start: 'top 65%', once: true },
          }),
      })
    }
    gsap.from('[data-offerte-rise]', {
      autoAlpha: 0,
      y: 32,
      duration: duration.long,
      ease: ease.cinematic,
      stagger: 0.12,
      scrollTrigger: { trigger: root.value, start: 'top 60%', once: true },
    })
  })
})
</script>

<template>
  <section id="offerte" ref="root" class="offerte on-dark" data-header-tone="dark" aria-labelledby="offerte-title">
    <UiPaintEdge side="top" :seed="21" />
    <div class="offerte__grid container-site">
      <header class="offerte__head">
        <h2 id="offerte-title" data-offerte-title class="offerte__title">Klaar voor een nieuwe laag?</h2>
        <p data-offerte-rise class="offerte__lead">
          Vertel kort wat er moet gebeuren. Ik bel u binnen 2 werkdagen terug en kom vrijblijvend langs
          om op te meten. Daarna krijgt u een vaste prijs.
        </p>
        <div data-offerte-rise class="offerte__direct">
          <span class="eyebrow offerte__direct-eyebrow">Liever bellen?</span>
          <a :href="site.phone.href" class="offerte__phone">{{ site.phone.display }}</a>
          <a :href="`mailto:${site.email}`" class="offerte__mail link-underline">{{ site.email }}</a>
        </div>
      </header>

      <div data-offerte-rise class="offerte__form-wrap tile">
        <div
          v-if="status === 'success'"
          ref="success"
          class="offerte__success"
          tabindex="-1"
          role="status"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
          <p>Bedankt. René neemt binnen 2 werkdagen contact op.</p>
        </div>

        <form v-else class="form" novalidate @submit.prevent="onSubmit">
          <!-- Honeypot -->
          <div class="form__hp" aria-hidden="true">
            <label for="f-website">Laat dit veld leeg</label>
            <input id="f-website" v-model="form.website" type="text" name="website" tabindex="-1" autocomplete="off" />
          </div>

          <div class="form__row form__row--2">
            <div class="field" :class="{ 'has-error': errors.naam }">
              <label for="f-naam" class="field__label">Naam <span class="field__req">(verplicht)</span></label>
              <input
                id="f-naam"
                v-model="form.naam"
                class="field__input"
                type="text"
                name="naam"
                autocomplete="name"
                required
                :aria-invalid="errors.naam ? 'true' : undefined"
                :aria-describedby="describedBy('naam')"
                @blur="validateField('naam')"
                @input="revalidate('naam')"
              />
              <p v-if="errors.naam" :id="'err-naam'" class="field__error">{{ errors.naam }}</p>
            </div>

            <div class="field" :class="{ 'has-error': errors.telefoon }">
              <label for="f-telefoon" class="field__label">Telefoonnummer <span class="field__req">(verplicht)</span></label>
              <input
                id="f-telefoon"
                v-model="form.telefoon"
                class="field__input"
                type="tel"
                name="telefoon"
                inputmode="tel"
                autocomplete="tel"
                required
                :aria-invalid="errors.telefoon ? 'true' : undefined"
                :aria-describedby="describedBy('telefoon')"
                @blur="validateField('telefoon')"
                @input="revalidate('telefoon')"
              />
              <p v-if="errors.telefoon" id="err-telefoon" class="field__error">{{ errors.telefoon }}</p>
            </div>
          </div>

          <div class="form__row form__row--2">
            <div class="field" :class="{ 'has-error': errors.email }">
              <label for="f-email" class="field__label">E-mailadres <span class="field__req">(verplicht)</span></label>
              <input
                id="f-email"
                v-model="form.email"
                class="field__input"
                type="email"
                name="email"
                inputmode="email"
                autocomplete="email"
                required
                :aria-invalid="errors.email ? 'true' : undefined"
                :aria-describedby="describedBy('email')"
                @blur="validateField('email')"
                @input="revalidate('email')"
              />
              <p v-if="errors.email" id="err-email" class="field__error">{{ errors.email }}</p>
            </div>

            <div class="field" :class="{ 'has-error': errors.plaats }">
              <label for="f-plaats" class="field__label">Plaats <span class="field__req">(verplicht)</span></label>
              <input
                id="f-plaats"
                v-model="form.plaats"
                class="field__input"
                type="text"
                name="plaats"
                autocomplete="address-level2"
                required
                :aria-invalid="errors.plaats ? 'true' : undefined"
                :aria-describedby="describedBy('plaats')"
                @blur="validateField('plaats')"
                @input="revalidate('plaats')"
              />
              <p v-if="errors.plaats" id="err-plaats" class="field__error">{{ errors.plaats }}</p>
            </div>
          </div>

          <fieldset
            class="field field--set"
            :class="{ 'has-error': errors.werk }"
            :aria-describedby="describedBy('werk')"
          >
            <legend class="field__label">Type werk <span class="field__req">(verplicht, meerdere mogelijk)</span></legend>
            <div class="checks">
              <label v-for="d in diensten" :key="d.id" class="check">
                <input
                  v-model="form.werk"
                  type="checkbox"
                  name="werk"
                  :value="d.id"
                  class="check__input"
                  :aria-invalid="errors.werk ? 'true' : undefined"
                  @change="revalidate('werk')"
                />
                <span class="check__box" aria-hidden="true" />
                <span class="check__label">{{ d.title }}</span>
              </label>
            </div>
            <p v-if="errors.werk" id="err-werk" class="field__error">{{ errors.werk }}</p>
          </fieldset>

          <div class="field" :class="{ 'has-error': errors.periode }">
            <label for="f-periode" class="field__label">Gewenste periode <span class="field__req">(verplicht)</span></label>
            <div class="select">
              <select
                id="f-periode"
                v-model="form.periode"
                class="field__input"
                name="periode"
                required
                :aria-invalid="errors.periode ? 'true' : undefined"
                :aria-describedby="describedBy('periode')"
                @blur="validateField('periode')"
                @change="revalidate('periode')"
              >
                <option value="" disabled>Kies een periode</option>
                <option v-for="p in periodes" :key="p" :value="p">{{ periodeLabels[p] }}</option>
              </select>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
            </div>
            <p v-if="errors.periode" id="err-periode" class="field__error">{{ errors.periode }}</p>
          </div>

          <div class="field" :class="{ 'has-error': errors.omschrijving }">
            <label for="f-omschrijving" class="field__label">Omschrijving <span class="field__req">(verplicht)</span></label>
            <p id="hint-omschrijving" class="field__hint">Wat moet er gebeuren, en ongeveer hoeveel? Bijvoorbeeld: "plafond woonkamer, 30 m², haarscheuren".</p>
            <textarea
              id="f-omschrijving"
              v-model="form.omschrijving"
              class="field__input field__input--area"
              name="omschrijving"
              rows="5"
              required
              :aria-invalid="errors.omschrijving ? 'true' : undefined"
              :aria-describedby="describedBy('omschrijving', 'hint-omschrijving')"
              @blur="validateField('omschrijving')"
              @input="revalidate('omschrijving')"
            />
            <p v-if="errors.omschrijving" id="err-omschrijving" class="field__error">{{ errors.omschrijving }}</p>
          </div>

          <div class="field">
            <label for="f-fotos" class="field__label">Foto's <span class="field__req">(optioneel, max. {{ MAX_PHOTOS }})</span></label>
            <p id="hint-fotos" class="field__hint">
              Een paar foto's van het werk helpen bij een goede eerste inschatting. JPG, PNG of WebP, maximaal
              {{ MAX_SOURCE_BYTES / 1_000_000 }} MB per foto.
            </p>
            <label class="file">
              <input
                id="f-fotos"
                ref="photoInput"
                type="file"
                name="fotos"
                :accept="PHOTO_ACCEPT"
                multiple
                class="file__input"
                aria-describedby="hint-fotos"
                @change="onFiles"
              />
              <span class="file__btn" aria-hidden="true">{{ photos.length ? "Foto's toevoegen" : "Foto's kiezen" }}</span>
              <span class="file__name" aria-live="polite">{{ photoStatus }}</span>
            </label>
            <ul v-if="photos.length" class="photos" aria-label="Gekozen foto's">
              <li v-for="(p, i) in photos" :key="p.id" class="photos__item">
                <img :src="p.url" :alt="p.name" class="photos__img" />
                <button
                  type="button"
                  class="photos__remove"
                  :aria-label="`Verwijder foto ${i + 1}`"
                  :disabled="status === 'sending'"
                  @click="onRemovePhoto(p.id)"
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" /></svg>
                </button>
              </li>
            </ul>
            <p v-if="photoNotice" class="field__hint field__hint--notice" role="status">{{ photoNotice }}</p>
          </div>

          <div class="form__submit">
            <UiButton type="submit" tone="dark" :disabled="status === 'sending' || photosBusy">
              {{ status === 'sending' ? 'Bezig met versturen…' : 'Vraag een vrijblijvende offerte aan' }}
            </UiButton>
            <p class="form__privacy">
              Uw gegevens gebruik ik alleen voor deze aanvraag. Zie de privacyverklaring onderaan de pagina.
            </p>
          </div>
          <div v-if="status === 'error' && serverMessage" class="field__error form__server" role="alert">
            <p>{{ serverMessage }}</p>
            <p v-if="sendFailed" class="form__fallback">
              Bel <a :href="site.phone.href">{{ site.phone.display }}</a> of mail
              <a :href="`mailto:${site.email}`">{{ site.email }}</a>.
            </p>
          </div>
        </form>
      </div>
    </div>
  </section>
</template>

<style scoped>
.offerte {
  position: relative;
  z-index: 2;
  /* overlap: a black sheet laid over the previous section */
  margin-top: -10vh;
  padding-block: 96px;
  background: var(--color-surface-deep);
  color: var(--color-text-inverse);
}
.offerte__grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 48px;
}
.offerte__title {
  font-size: var(--text-h1);
  line-height: var(--text-h1--line-height);
  letter-spacing: var(--text-h1--letter-spacing);
  max-width: 10ch;
}
.offerte__lead {
  margin-top: 24px;
  max-width: 40ch;
  font-size: var(--text-lead);
  line-height: var(--text-lead--line-height);
  letter-spacing: var(--text-lead--letter-spacing);
  color: var(--color-text-inverse-muted);
}
.offerte__direct {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  margin-top: 40px;
  padding-top: 24px;
  border-top: 1px solid var(--color-border-hairline-inverse);
}
.offerte__direct-eyebrow {
  color: var(--color-accent-warm);
  margin-bottom: 8px;
}
.offerte__phone {
  font-family: var(--font-heading);
  font-weight: 600;
  font-size: var(--text-h2);
  line-height: 1.15;
  letter-spacing: var(--text-h2--letter-spacing);
  font-variant-numeric: lining-nums tabular-nums;
  color: var(--color-text-inverse);
  min-height: 44px;
  transition: color 0.3s ease;
}
.offerte__phone:hover {
  color: var(--color-accent-inverse);
}
.offerte__mail {
  color: var(--color-accent-inverse);
  min-height: 44px;
  display: inline-flex;
  align-items: center;
}
.offerte__form-wrap {
  padding: 24px 20px;
  background: var(--color-surface-dark);
}

/* Form */
.form {
  display: flex;
  flex-direction: column;
  gap: 28px;
}
.form__row {
  display: grid;
  gap: 28px;
}
.form__hp {
  position: absolute;
  left: -9999px;
  width: 1px;
  height: 1px;
  overflow: hidden;
}
.field {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
  border: 0;
  padding: 0;
  margin: 0;
}
.field__label {
  font-size: var(--text-small);
  font-weight: 600;
  color: var(--color-text-inverse);
  padding: 0;
}
.field__req {
  font-weight: 400;
  color: var(--color-text-inverse-muted);
}
.field__hint {
  margin-top: -4px;
  font-size: var(--text-small);
  color: var(--color-text-inverse-muted);
}
.field__hint--notice {
  color: var(--color-accent-warm);
}
.field__input {
  width: 100%;
  min-height: 52px;
  padding: 12px 16px;
  border: 1px solid var(--color-border-input-inverse);
  border-radius: var(--radius-control);
  background: var(--color-surface-deep);
  color: var(--color-text-inverse);
  font: inherit;
  font-size: 1.0625rem;
  appearance: none;
  transition: border-color 0.3s ease;
}
.field__input:hover {
  border-color: var(--color-text-inverse-muted);
}
.field__input:focus-visible {
  outline: 2px solid var(--color-accent-inverse);
  outline-offset: 3px;
}
.field__input--area {
  min-height: 140px;
  resize: vertical;
  line-height: 1.5;
}
.has-error .field__input {
  border-color: var(--color-state-error-inverse);
}
.field__error {
  font-size: var(--text-small);
  color: var(--color-state-error-inverse);
}
.form__fallback {
  margin-top: 0.5em;
  color: var(--color-text-inverse);
}
.form__fallback a {
  color: var(--color-accent-inverse);
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 3px;
  white-space: nowrap;
}
.select {
  position: relative;
}
.select svg {
  position: absolute;
  right: 14px;
  top: 50%;
  width: 20px;
  height: 20px;
  translate: 0 -50%;
  fill: none;
  stroke: var(--color-text-inverse-muted);
  stroke-width: 1.5;
  pointer-events: none;
}
.select option {
  background: var(--color-surface-deep);
  color: var(--color-text-inverse);
}

/* Checkboxes */
.checks {
  display: grid;
  gap: 8px;
}
.check {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 48px;
  padding: 0 14px;
  border: 1px solid var(--color-border-hairline-inverse);
  border-radius: var(--radius-control);
  cursor: pointer;
  transition: border-color 0.3s ease;
}
.check:hover {
  border-color: var(--color-border-input-inverse);
}
.check__input {
  position: absolute;
  opacity: 0;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  cursor: pointer;
}
.check__box {
  position: relative;
  flex: none;
  width: 20px;
  height: 20px;
  border: 1px solid var(--color-border-input-inverse);
  border-radius: 6px;
  background: var(--color-surface-deep);
  overflow: hidden;
}
.check__box::after {
  content: '';
  position: absolute;
  inset: 0;
  background: var(--color-accent-inverse);
  transform: scale(0);
  border-radius: 50%;
  transition:
    transform 0.4s var(--ease-out-expo),
    border-radius 0.4s ease;
}
.check__input:checked ~ .check__box::after {
  transform: scale(1);
  border-radius: 0;
}
.check__input:checked ~ .check__box {
  border-color: var(--color-accent-inverse);
}
.check:has(.check__input:focus-visible) {
  outline: 2px solid var(--color-accent-inverse);
  outline-offset: 3px;
}
.check:has(.check__input:checked) {
  border-color: var(--color-accent-inverse);
}
.has-error .check__box {
  border-color: var(--color-state-error-inverse);
}
.check__label {
  font-size: 1rem;
}

/* File */
.file {
  position: relative;
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}
.file__input {
  position: absolute;
  inset: 0;
  opacity: 0;
  cursor: pointer;
}
.file__btn {
  display: inline-flex;
  align-items: center;
  min-height: 48px;
  padding: 0 20px;
  box-shadow: inset 0 0 0 1px var(--color-accent-inverse);
  border-radius: var(--radius-pill);
  color: var(--color-accent-inverse);
  font-weight: 500;
}
.file:has(.file__input:focus-visible) .file__btn {
  outline: 2px solid var(--color-accent-inverse);
  outline-offset: 3px;
}
.file__name {
  font-size: var(--text-small);
  color: var(--color-text-inverse-muted);
}

.photos {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  max-width: 340px;
}
.photos__item {
  position: relative;
  aspect-ratio: 1;
}
.photos__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: var(--radius-control);
}
/* 44px touch target around a smaller visible button */
.photos__remove {
  position: absolute;
  top: 0;
  right: 0;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  cursor: pointer;
}
.photos__remove svg {
  width: 26px;
  height: 26px;
  padding: 3px;
  border-radius: 50%;
  background: var(--color-surface-deep);
  fill: none;
  stroke: var(--color-text-inverse);
  stroke-width: 2;
  stroke-linecap: round;
}
.photos__remove:focus-visible {
  outline: 2px solid var(--color-accent-inverse);
  outline-offset: -4px;
  border-radius: 50%;
}

.form__submit {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 16px;
  padding-top: 8px;
}
.form__privacy {
  font-size: var(--text-small);
  color: var(--color-text-inverse-muted);
  max-width: 48ch;
}
.offerte__success {
  display: flex;
  gap: 16px;
  align-items: flex-start;
  padding: 8px;
  color: var(--color-state-success-inverse);
  font-family: var(--font-heading);
  font-weight: 600;
  font-size: var(--text-h3);
  line-height: 1.3;
}
.offerte__success:focus-visible {
  outline: 2px solid var(--color-accent-inverse);
  outline-offset: 3px;
}
.offerte__success svg {
  flex: none;
  width: 28px;
  height: 28px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.75;
  stroke-linecap: round;
  stroke-linejoin: round;
}

@media (min-width: 640px) {
  .form__row--2,
  .checks {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (min-width: 768px) {
  .offerte {
    padding-block: 128px;
  }
  .offerte__form-wrap {
    padding: 40px;
  }
}
@media (min-width: 1024px) {
  .offerte__grid {
    grid-template-columns: 5fr 7fr;
    gap: 96px;
  }
  .offerte__head {
    position: sticky;
    top: calc(var(--header-h) + 48px);
    align-self: start;
  }
}
</style>
