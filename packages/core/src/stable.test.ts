import { describe, expect, it } from 'vitest'
import { structuralKey } from './stable'

describe('structuralKey', () => {
  it('is the same for equal inline objects, so a fresh literal each render keeps its identity', () => {
    expect(structuralKey({ pan: true, zoom: true })).toBe(structuralKey({ pan: true, zoom: true }))
    expect(structuralKey({ pan: true })).not.toBe(structuralKey({ pan: false }))
  })

  it('tells undefined and null apart', () => {
    expect(structuralKey(undefined)).not.toBe(structuralKey(null))
  })
})
