import { describe, expect, it } from 'vitest'
import { sameItems, structuralKey } from './stable'

describe('structuralKey', () => {
  it('is the same for equal inline objects, so a fresh literal each render keeps its identity', () => {
    expect(structuralKey({ pan: true, zoom: true })).toBe(structuralKey({ pan: true, zoom: true }))
    expect(structuralKey({ pan: true })).not.toBe(structuralKey({ pan: false }))
  })

  it('tells undefined and null apart', () => {
    expect(structuralKey(undefined)).not.toBe(structuralKey(null))
  })
})

describe('sameItems', () => {
  it('is true for a new array of the same objects, false when one differs or moves', () => {
    const a = {}
    const b = {}
    expect(sameItems([a, b], [a, b])).toBe(true)
    expect(sameItems([a, b], [b, a])).toBe(false)
    expect(sameItems([a], [a, b])).toBe(false)
  })
})
