import { describe, expect, it } from 'vitest'
import { DEFAULT_POLYLINE, POLYLINE_DASHES } from './defaults'
import { greatCirclePath, patternDash, polylineRuns, resolvePolyline, resolvePolylines } from './polylines'
import type { MapCoordinate } from './types/geo'
import type { MapPolyline } from './types/polylines'

const a: MapCoordinate = { latitude: 48.2, longitude: 16.37 }
const b: MapCoordinate = { latitude: 48.21, longitude: 16.38 }
const c: MapCoordinate = { latitude: 48.22, longitude: 16.39 }
const d: MapCoordinate = { latitude: 48.23, longitude: 16.4 }

describe('resolvePolyline', () => {
  it('fills every default for a bare line', () => {
    expect(resolvePolyline({ id: 'r', coordinates: [a, b] })).toEqual({
      id: 'r',
      coordinates: [a, b],
      color: DEFAULT_POLYLINE.color,
      width: 4,
      dash: null,
      border: null,
      runs: [{ color: DEFAULT_POLYLINE.color, coordinates: [a, b] }],
      geodesic: false,
      cap: 'round',
      join: 'round',
      features: [],
    })
  })

  it('lists the features a line uses and keeps dotted lines round', () => {
    const line = resolvePolyline({
      id: 'r',
      coordinates: [a, b, c],
      pattern: 'dotted',
      cap: 'butt',
      border: { color: 'white', width: 1 },
      segmentColors: ['red', 'green'],
      geodesic: true,
    })
    expect(line?.dash).toEqual(POLYLINE_DASHES.dotted)
    expect(line?.cap).toBe('round')
    expect(line?.features).toEqual(['pattern', 'border', 'segmentColors', 'geodesic'])
  })

  it('drops points off the globe, and a line left with fewer than two', () => {
    const bad: MapCoordinate = { latitude: 95, longitude: 0 }
    expect(resolvePolyline({ id: 'r', coordinates: [a, bad, b] })?.coordinates).toEqual([a, b])
    expect(resolvePolyline({ id: 'r', coordinates: [a, bad] })).toBeNull()
  })

  it('resolves a line object once', () => {
    const line: MapPolyline = { id: 'r', coordinates: [a, b] }
    expect(resolvePolyline(line)).toBe(resolvePolyline(line))
  })
})

describe('resolvePolylines', () => {
  it('keeps the first line of an id and skips lines it cannot draw', () => {
    const lines = resolvePolylines([
      { id: 'r', coordinates: [a, b], color: 'red' },
      { id: 'r', coordinates: [b, c], color: 'blue' },
      { id: 'short', coordinates: [a] },
    ])
    expect(lines.map((line) => [line.id, line.color])).toEqual([['r', 'red']])
  })
})

describe('patternDash', () => {
  it('reads named and custom patterns, in widths', () => {
    expect(patternDash('solid')).toBeNull()
    expect(patternDash('dashed')).toEqual(POLYLINE_DASHES.dashed)
    expect(patternDash({ dash: [3, 1] })).toEqual([3, 1])
    expect(patternDash({ dash: [2] })).toEqual([2, 2])
    expect(patternDash({ dash: [2, 0] })).toBeNull()
  })
})

describe('polylineRuns', () => {
  it('splits where the colour changes and shares the point between runs', () => {
    expect(polylineRuns([a, b, c, d], 'gray', ['red', 'red', 'green'])).toEqual([
      { color: 'red', coordinates: [a, b, c] },
      { color: 'green', coordinates: [c, d] },
    ])
  })

  it('draws segments without a colour in the line colour', () => {
    expect(polylineRuns([a, b, c], 'gray', ['red'])).toEqual([
      { color: 'red', coordinates: [a, b] },
      { color: 'gray', coordinates: [b, c] },
    ])
  })
})

describe('greatCirclePath', () => {
  it('bends north between Vienna and New York, and ends where the line does', () => {
    const vienna = { latitude: 48.21, longitude: 16.37 }
    const newYork = { latitude: 40.71, longitude: -74.01 }
    const path = greatCirclePath([vienna, newYork], 5)
    expect(path[0]).toEqual(vienna)
    expect(path.at(-1)?.latitude).toBeCloseTo(newYork.latitude, 6)
    expect(path.at(-1)?.longitude).toBeCloseTo(newYork.longitude, 6)
    expect(Math.max(...path.map((point) => point.latitude))).toBeGreaterThan(52)
  })

  it('crosses the antimeridian without wrapping round the world', () => {
    const path = greatCirclePath(
      [
        { latitude: 35.68, longitude: 139.69 },
        { latitude: 37.77, longitude: -122.42 },
      ],
      5,
    )
    for (let i = 1; i < path.length; i++)
      expect(Math.abs((path[i]?.longitude ?? 0) - (path[i - 1]?.longitude ?? 0))).toBeLessThan(180)
    expect(path.at(-1)?.longitude).toBeCloseTo(360 - 122.42, 6)
  })
})
