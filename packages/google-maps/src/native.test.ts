import { describe, expect, it, vi } from 'vitest'
import { resolvePolygons, resolvePolylines } from '@gugell/nitro-ui-maps'

// processColor needs the renderer's native side; here a colour is opaque white, or its alpha byte.
vi.mock('nitro-ui-renderer', () => ({
  processColor: (color: string | number) => (typeof color === 'number' ? color : 0xffffffff),
}))

const {
  googleDash,
  mapStyleJSON,
  nativeClusterStyle,
  nativeMarker,
  nativePolygon,
  nativePolyline,
  pointImage,
  withOpacity,
} = await import('./native')

const A = { latitude: 48.2, longitude: 16.37 }
const B = { latitude: 48.21, longitude: 16.38 }
const C = { latitude: 48.22, longitude: 16.36 }

/** The one line these polylines resolve to. */
const onlyLine = (polylines: Parameters<typeof resolvePolylines>[0]) => {
  const [line] = resolvePolylines(polylines)
  if (!line) throw new Error('the line did not resolve')
  return line
}

/** The one polygon these polygons resolve to. */
const onlyShape = (polygons: Parameters<typeof resolvePolygons>[0]) => {
  const [shape] = resolvePolygons(polygons)
  if (!shape) throw new Error('the polygon did not resolve')
  return shape
}

describe('googleDash', () => {
  it('folds round caps into flat-ended dashes: each dash a width longer, each gap a width shorter', () => {
    expect(googleDash([2, 2.5], 4, 'round')).toEqual([12, 6])
    expect(googleDash([2, 2.5], 4, 'square')).toEqual([12, 6])
  })

  it('keeps a dotted line as round dots one width apart', () => {
    expect(googleDash([0, 2], 3, 'round')).toEqual([0, 3])
  })

  it('takes butt-capped dashes as they are, in points', () => {
    expect(googleDash([4, 2], 2, 'butt')).toEqual([8, 4])
  })

  it('never makes a gap shorter than nothing, and a solid line has no dash', () => {
    expect(googleDash([1, 0.5], 4, 'round')).toEqual([8, 0])
    expect(googleDash(null, 4, 'round')).toEqual([])
  })
})

describe('withOpacity', () => {
  it('scales the alpha byte only', () => {
    expect(withOpacity(0x7c3aedff, 0.25)).toBe(0x7c3aed40)
    expect(withOpacity(0xffffffff, 1)).toBe(0xffffffff)
    expect(withOpacity(0x11223380, 0)).toBe(0x11223300)
  })
})

describe('nativePolyline', () => {
  it('sends a dotted line as dots, the border as a colour and a width', () => {
    const line = onlyLine([
      { id: 'walk', coordinates: [A, B], width: 3, pattern: 'dotted', border: { color: '#FFF', width: 1 } },
    ])
    const native = nativePolyline(line)
    expect(native.dash).toEqual([0, 3])
    expect(native.borderWidth).toBe(1)
    expect(native.cap).toBe('round')
    expect(nativePolyline(line)).toBe(native)
  })

  it('sends a solid line with no dash, no border and one run', () => {
    const line = onlyLine([{ id: 'r', coordinates: [A, B] }])
    expect(nativePolyline(line)).toMatchObject({ dash: [], borderWidth: 0, runs: [{ coordinates: [A, B] }] })
  })

  it('sends a run per colour, sharing their end points', () => {
    const line = onlyLine([{ id: 't', coordinates: [A, B, C], segmentColors: [0xff0000ff, 0x00ff00ff] }])
    expect(nativePolyline(line).runs).toEqual([
      { color: 0xff0000ff, coordinates: [A, B] },
      { color: 0x00ff00ff, coordinates: [B, C] },
    ])
  })
})

describe('nativePolygon', () => {
  it('sends the outer ring and holes closed, the fill opacity in the fill colour', () => {
    const shape = onlyShape([
      {
        id: 'zone',
        coordinates: [A, B, C],
        holes: [[A, B, C]],
        fillColor: 0x7c3aedff,
        fillOpacity: 0.5,
        strokeWidth: 2,
        strokePattern: 'dashed',
      },
    ])
    const native = nativePolygon(shape)
    expect(native.outer.coordinates).toEqual([A, B, C, A])
    expect(native.holes).toEqual([{ coordinates: [A, B, C, A] }])
    expect(native.fillColor).toBe(0x7c3aed80)
    expect(native.strokeDash).toEqual([6, 3])
    expect(nativePolygon(shape)).toBe(native)
  })

  it('sends a solid outline with no dash', () => {
    expect(nativePolygon(onlyShape([{ id: 'p', coordinates: [A, B, C] }])).strokeDash).toEqual([])
  })
})

describe('nativeClusterStyle', () => {
  it('keeps the radius and the shared maxZoom for the native side to convert', () => {
    const style = nativeClusterStyle({
      radius: 50,
      maxZoom: 14,
      steps: [{ minCount: 1, diameter: 40, color: 0x7c3aedff }],
      borderColor: 0xffffffff,
      borderWidth: 3,
      textColor: 0xffffffff,
      textSize: 13,
    })
    expect(style).toMatchObject({ radius: 50, maxZoom: 14, steps: [{ minCount: 1, diameter: 40, color: 0x7c3aedff }] })
  })
})

describe('mapStyleJSON', () => {
  it('passes JSON text through and serialises rules', () => {
    expect(mapStyleJSON('[]')).toBe('[]')
    expect(mapStyleJSON([{ featureType: 'poi', stylers: [{ visibility: 'off' }] }])).toBe(
      '[{"featureType":"poi","stylers":[{"visibility":"off"}]}]',
    )
    expect(mapStyleJSON(undefined)).toBeUndefined()
  })
})

describe('pointImage', () => {
  it('draws the point style as a dot its ring wide', () => {
    expect(pointImage({ color: '#7C3AED', radius: 8, borderColor: '#FFF', borderWidth: 3 }).size).toBe(22)
  })
})

describe('nativeMarker', () => {
  it('converts a marker object once', () => {
    const marker = { id: 'a', coordinate: A, icon: 'bar' }
    expect(nativeMarker(marker)).toEqual({
      id: 'a',
      latitude: 48.2,
      longitude: 16.37,
      icon: 'bar',
      selectedIcon: undefined,
    })
    expect(nativeMarker(marker)).toBe(nativeMarker(marker))
  })
})
