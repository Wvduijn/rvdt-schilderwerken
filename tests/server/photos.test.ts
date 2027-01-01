import { describe, expect, it } from 'vitest'
import { MAX_PHOTO_BYTES, MAX_REQUEST_BYTES } from '#shared/photos'
import { checkRequestSize, collectPhotos, isJpeg, parseOfferteParts } from '../../server/utils/photos'

const jpeg = (size = 16) => {
  const buf = Buffer.alloc(size)
  buf.set([0xff, 0xd8, 0xff, 0xe0])
  return buf
}
const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a])
const foto = (data: Buffer) => ({ name: 'foto', data })
const status = (statusCode: number) => expect.objectContaining({ statusCode })

describe('isJpeg', () => {
  it('goes by the first bytes', () => {
    expect(isJpeg(jpeg())).toBe(true)
    expect(isJpeg(png)).toBe(false)
    expect(isJpeg(Buffer.from('<?php'))).toBe(false)
    expect(isJpeg(Buffer.alloc(0))).toBe(false)
  })
})

describe('checkRequestSize', () => {
  it('rejects requests over the limit', () => {
    expect(() => checkRequestSize(MAX_REQUEST_BYTES + 1)).toThrow(status(413))
    expect(() => checkRequestSize(Number.NaN)).toThrow(status(413))
    expect(() => checkRequestSize(MAX_REQUEST_BYTES)).not.toThrow()
  })
})

describe('collectPhotos', () => {
  it('names the photos itself and ignores other parts', () => {
    const photos = collectPhotos([foto(jpeg()), { name: 'data', data: Buffer.from('{}') }, foto(jpeg())])
    expect(photos.map((p) => p.filename)).toEqual(['foto-1.jpg', 'foto-2.jpg'])
  })
  it('rejects more than 5 photos', () => {
    expect(() => collectPhotos(Array.from({ length: 6 }, () => foto(jpeg())))).toThrow(status(413))
  })
  it('rejects a photo over the limit', () => {
    expect(() => collectPhotos([foto(jpeg(MAX_PHOTO_BYTES + 1))])).toThrow(status(413))
    expect(() => collectPhotos([foto(jpeg(MAX_PHOTO_BYTES))])).not.toThrow()
  })
  it('rejects anything that is not a JPEG', () => {
    expect(() => collectPhotos([foto(jpeg()), foto(png)])).toThrow(status(415))
  })
})

describe('parseOfferteParts', () => {
  it('returns the fields and the photos', () => {
    const r = parseOfferteParts([{ name: 'data', data: Buffer.from('{"naam":"Zoë"}') }, foto(jpeg())])
    expect(r.fields).toEqual({ naam: 'Zoë' })
    expect(r.photos).toHaveLength(1)
  })
  it('rejects missing or broken form data', () => {
    expect(() => parseOfferteParts(undefined)).toThrow(status(422))
    expect(() => parseOfferteParts([foto(jpeg())])).toThrow(status(422))
    expect(() => parseOfferteParts([{ name: 'data', data: Buffer.from('{nope') }])).toThrow(status(422))
  })
})
