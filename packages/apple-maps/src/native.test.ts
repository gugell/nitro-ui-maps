import { describe, expect, it, vi } from 'vitest'
import { resolvePolylines } from '@gugell/nitro-ui-maps'

// processColor needs the renderer's native side; the conversions only pass its result through.
vi.mock('nitro-ui-renderer', () => ({ processColor: (color: string) => color.length }))

const { nativeMarker, nativePolyline, pointImage } = await import('./native')

/** The one line these polylines resolve to. */
const onlyLine = (polylines: Parameters<typeof resolvePolylines>[0]) => {
  const [line] = resolvePolylines(polylines)
  if (!line) throw new Error('the line did not resolve')
  return line
}

describe('nativePolyline', () => {
  it('sends the dash in points and the border as a colour and a width', () => {
    const line = onlyLine([
      {
        id: 'walk',
        coordinates: [
          { latitude: 48.2, longitude: 16.37 },
          { latitude: 48.21, longitude: 16.38 },
        ],
        width: 3,
        pattern: 'dotted',
        border: { color: '#FFF', width: 1 },
      },
    ])
    const native = nativePolyline(line)
    expect(native.dash).toEqual([0, 6])
    expect(native.borderWidth).toBe(1)
    expect(native.cap).toBe('round')
    expect(nativePolyline(line)).toBe(native)
  })

  it('sends a solid line with no dash and no border', () => {
    const line = onlyLine([
      {
        id: 'r',
        coordinates: [
          { latitude: 1, longitude: 2 },
          { latitude: 3, longitude: 4 },
        ],
      },
    ])
    expect(nativePolyline(line)).toMatchObject({
      dash: [],
      borderWidth: 0,
      runs: [{ coordinates: line.coordinates }],
    })
  })
})

describe('pointImage', () => {
  it('draws the point style as a dot its ring wide', () => {
    expect(pointImage({ color: '#7C3AED', radius: 8, borderColor: '#FFF', borderWidth: 3 }).size).toBe(22)
  })
})

describe('nativeMarker', () => {
  it('converts a marker object once', () => {
    const marker = { id: 'a', coordinate: { latitude: 1, longitude: 2 }, icon: 'bar' }
    expect(nativeMarker(marker)).toEqual({ id: 'a', latitude: 1, longitude: 2, icon: 'bar', selectedIcon: undefined })
    expect(nativeMarker(marker)).toBe(nativeMarker(marker))
  })
})

describe('nativePolygon', () => {
  it('splits the rings into outer and holes and sends the outline dash in points', async () => {
    const { resolvePolygons } = await import('@gugell/nitro-ui-maps')
    const { nativePolygon } = await import('./native')
    const a = { latitude: 48.2, longitude: 16.37 }
    const b = { latitude: 48.21, longitude: 16.38 }
    const c = { latitude: 48.22, longitude: 16.36 }
    const [shape] = resolvePolygons([
      {
        id: 'zone',
        coordinates: [a, b, c],
        holes: [[a, b, c]],
        strokeWidth: 3,
        strokePattern: 'dashed',
        fillOpacity: 0.4,
      },
    ])
    if (!shape) throw new Error('the polygon did not resolve')
    const native = nativePolygon(shape)
    expect(native.outer.coordinates).toEqual([a, b, c, a])
    expect(native.holes).toHaveLength(1)
    expect(native.strokeDash).toEqual([6, 7.5])
    expect(native.fillOpacity).toBe(0.4)
  })
})
