import { describe, expect, it } from 'vitest'
import { POLYLINE_PRESETS, TRAFFIC_COLORS } from './defaults'
import {
  circleLine,
  circlePath,
  flightLine,
  polygonLine,
  regionLine,
  routeLine,
  trafficLine,
  walkingLine,
} from './lineFactories'
import { resolvePolyline } from './polylines'
import type { MapCoordinate } from './types/geo'

const a = { latitude: 48.2, longitude: 16.37 }
const b = { latitude: 48.21, longitude: 16.38 }
const c = { latitude: 48.22, longitude: 16.36 }

/** Metres between two points on the globe (haversine), to check the circle. */
function metres(from: MapCoordinate, to: MapCoordinate) {
  const rad = Math.PI / 180
  const h =
    Math.sin(((to.latitude - from.latitude) * rad) / 2) ** 2 +
    Math.cos(from.latitude * rad) *
      Math.cos(to.latitude * rad) *
      Math.sin(((to.longitude - from.longitude) * rad) / 2) ** 2
  return 2 * 6_371_008.8 * Math.asin(Math.sqrt(h))
}

describe('line factories', () => {
  it('start from their preset and let the style win', () => {
    expect(routeLine('r', [a, b])).toEqual({ ...POLYLINE_PRESETS.route, id: 'r', coordinates: [a, b] })
    expect(routeLine('r', [a, b], { width: 9, color: '#123456' })).toMatchObject({ width: 9, color: '#123456' })
    expect(walkingLine('w', [a, b]).pattern).toBe('dotted')
    expect(flightLine('f', a, b)).toMatchObject({ geodesic: true, pattern: 'dashed', coordinates: [a, b] })
  })

  it('colour traffic per stretch, unknown stretches in the line colour', () => {
    const line = trafficLine('t', [a, b, c, a], ['free', null, 'stopped'], { color: '#000000' })
    expect(line.segmentColors).toEqual([TRAFFIC_COLORS.free, '#000000', TRAFFIC_COLORS.stopped])
    expect(resolvePolyline(line)?.runs).toHaveLength(3)
  })

  it('close outlines once', () => {
    expect(polygonLine('p', [a, b, c]).coordinates).toEqual([a, b, c, a])
    expect(polygonLine('p', [a, b, c, a]).coordinates).toEqual([a, b, c, a])
    const region = regionLine('g', { latitude: 48, longitude: 16, latitudeDelta: 2, longitudeDelta: 4 })
    expect(region.coordinates).toHaveLength(5)
    expect(region.coordinates[0]).toEqual({ latitude: 49, longitude: 14 })
    expect(region.coordinates[2]).toEqual({ latitude: 47, longitude: 18 })
  })

  it('draw a circle every point its radius from the centre', () => {
    const path = circlePath(a, 500)
    expect(path).toHaveLength(65)
    expect(path[path.length - 1]).toEqual(path[0])
    for (const point of path) expect(metres(a, point)).toBeCloseTo(500, 3)
    expect(circleLine('c', a, 500, { pattern: 'dashed' }).pattern).toBe('dashed')
  })
})
