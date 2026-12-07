import { describe, expect, it } from 'vitest'
import { googleMapsCapabilities } from './capabilities'

describe('googleMapsCapabilities', () => {
  it('draws everything on Android, polygons and line taps included', () => {
    const android = googleMapsCapabilities('android')
    expect(android.clustering && android.polylines && android.polygons).toBe(true)
    expect(android.polylineFeatures).toContain('press')
    expect(android.polygonFeatures).toEqual(['holes', 'strokePattern', 'press'])
  })

  it('draws the same on iOS, with SF Symbol glyphs instead of drawables', () => {
    const ios = googleMapsCapabilities('ios')
    expect({ ...ios, glyphs: [] }).toEqual({ ...googleMapsCapabilities('android'), glyphs: [] })
    expect(ios.glyphs).toEqual(['sfSymbol'])
  })
})
