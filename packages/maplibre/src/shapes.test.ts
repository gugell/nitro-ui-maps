import { describe, expect, it } from 'vitest'
import { POLYLINE_DASHES, resolvePolygons } from '@gugell/nitro-ui-maps'
import { BASE_OUTLINE_DASHES, outlineDashes, SHAPE_FILL_LAYER, shapeLayers, shapesGeoJSON } from './shapes'

const a = { latitude: 48.2, longitude: 16.37 }
const b = { latitude: 48.21, longitude: 16.38 }
const c = { latitude: 48.22, longitude: 16.36 }
const color = (value: unknown) => String(value)

describe('MapLibre shapes', () => {
  it('keep the base outline layers and add a custom dash once', () => {
    const shapes = resolvePolygons([
      { id: 'p', coordinates: [a, b, c], strokePattern: { dash: [1, 3] } },
      { id: 'q', coordinates: [a, b, c], strokePattern: { dash: [1, 3] } },
    ])
    expect(outlineDashes(shapes)).toEqual([...BASE_OUTLINE_DASHES, [1, 3]])
    const layers = shapeLayers(outlineDashes(shapes))
    expect(layers[0]?.id).toBe(SHAPE_FILL_LAYER)
    expect(layers).toHaveLength(5)
  })

  it('write a fill per shape with its holes, and an outline unless its width is 0', () => {
    const shapes = resolvePolygons([
      { id: 'p', coordinates: [a, b, c], holes: [[a, b, c]], strokePattern: 'dashed', fillOpacity: 0.5 },
      { id: 'q', coordinates: [a, b, c], strokeWidth: 0 },
    ])
    const { features } = JSON.parse(shapesGeoJSON(shapes, color))
    expect(features).toHaveLength(3)
    expect(features[0].geometry.coordinates).toHaveLength(2)
    expect(features[0].properties).toMatchObject({ polygonId: 'p', kind: 'fill', opacity: 0.5, order: 0 })
    expect(features[1].properties.kind).toBe(`outline|${POLYLINE_DASHES.dashed.join(',')}`)
    expect(features[2].properties).toMatchObject({ polygonId: 'q', kind: 'fill', order: 1 })
  })
})
