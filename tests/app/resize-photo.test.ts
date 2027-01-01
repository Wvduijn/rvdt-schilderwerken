import { describe, expect, it } from 'vitest'
import { fitWithin, isAllowedPhoto } from '../../app/utils/resize-photo'

describe('fitWithin', () => {
  it('scales the longest edge down and never up', () => {
    expect(fitWithin(4032, 3024, 1600)).toEqual({ width: 1600, height: 1200 })
    expect(fitWithin(3024, 4032, 1600)).toEqual({ width: 1200, height: 1600 })
    expect(fitWithin(800, 600, 1600)).toEqual({ width: 800, height: 600 })
    expect(fitWithin(9000, 2, 1600)).toEqual({ width: 1600, height: 1 })
  })
})

describe('isAllowedPhoto', () => {
  it('accepts only JPG, PNG and WebP', () => {
    expect(isAllowedPhoto({ name: 'IMG_1.JPG', type: 'image/jpeg' })).toBe(true)
    expect(isAllowedPhoto({ name: 'a.webp', type: '' })).toBe(true)
    expect(isAllowedPhoto({ name: 'a.pdf', type: 'application/pdf' })).toBe(false)
    expect(isAllowedPhoto({ name: 'a.svg', type: 'image/svg+xml' })).toBe(false)
    expect(isAllowedPhoto({ name: 'a.jpg.exe', type: '' })).toBe(false)
    expect(isAllowedPhoto({ name: 'a.exe', type: 'image/jpeg' })).toBe(false)
  })
})
