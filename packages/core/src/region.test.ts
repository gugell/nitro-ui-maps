import { describe, expect, it } from 'vitest'
import { regionForZoom, zoomForRegion } from './region'

describe('region ↔ zoom', () => {
  it('round-trips a camera through its region', () => {
    const size = { width: 390, height: 844 }
    const camera = { latitude: 48.2082, longitude: 16.3738, zoom: 13 }
    const region = regionForZoom(camera, size)
    expect(region.longitudeDelta).toBeCloseTo((390 / (512 * 2 ** 13)) * 360, 10)
    expect(zoomForRegion(region, size).zoom).toBeCloseTo(13, 6)
  })
})
