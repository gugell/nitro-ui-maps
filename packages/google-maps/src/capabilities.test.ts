import { describe, expect, it } from 'vitest'
import { NO_CAPABILITIES } from '@gugell/nitro-ui-maps'
import { googleMapsCapabilities } from './capabilities'

describe('googleMapsCapabilities', () => {
  it('draws everything on Android, polygons and line taps included', () => {
    const android = googleMapsCapabilities('android')
    expect(android.clustering && android.polylines && android.polygons).toBe(true)
    expect(android.polylineFeatures).toContain('press')
    expect(android.polygonFeatures).toEqual(['holes', 'strokePattern', 'press'])
  })

  it('claims nothing on iOS, where the view is a placeholder', () => {
    expect(googleMapsCapabilities('ios')).toEqual(NO_CAPABILITIES)
  })
})
