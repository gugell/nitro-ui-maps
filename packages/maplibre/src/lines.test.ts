import { describe, expect, it } from 'vitest'
import { resolvePolylines } from '@gugell/nitro-ui-maps'
import { BASE_LINE_GROUPS, LINES_SOURCE, lineGroups, lineLayers, linesGeoJSON, withLineLayers } from './lines'
import { OSM_RASTER_STYLE } from './style'

const a = { latitude: 48.2, longitude: 16.37 }
const b = { latitude: 48.21, longitude: 16.38 }
const c = { latitude: 48.22, longitude: 16.39 }
const color = (value: unknown) => String(value)

describe('lineGroups', () => {
  it('keeps the base groups for lines that use them', () => {
    const lines = resolvePolylines([
      { id: 'walk', coordinates: [a, b], pattern: 'dotted' },
      { id: 'route', coordinates: [a, b], pattern: 'dashed' },
    ])
    expect(lineGroups(lines)).toEqual(BASE_LINE_GROUPS)
  })

  it('adds a group for a cap or dash the base lacks', () => {
    const lines = resolvePolylines([{ id: 'r', coordinates: [a, b], cap: 'butt', pattern: { dash: [4, 1] } }])
    expect(lineGroups(lines).slice(BASE_LINE_GROUPS.length)).toEqual([{ cap: 'butt', dash: [4, 1] }])
  })
})

describe('lineLayers', () => {
  it('draws every border under every line', () => {
    const ids = lineLayers(BASE_LINE_GROUPS).map((layer) => layer.id)
    expect(ids).toEqual([
      'nitro-maps-line-border-round',
      'nitro-maps-line-round|solid',
      'nitro-maps-line-round|2,2.5',
      'nitro-maps-line-round|0,2',
    ])
  })

  it('goes above the style and adds the empty source', () => {
    const style = withLineLayers(OSM_RASTER_STYLE, BASE_LINE_GROUPS)
    expect(style.layers[0]).toEqual(OSM_RASTER_STYLE.layers[0])
    expect(style.sources[LINES_SOURCE]).toBeDefined()
  })
})

describe('linesGeoJSON', () => {
  it('writes a border wider by both sides, then a feature per colour run', () => {
    const lines = resolvePolylines([
      {
        id: 'traffic',
        coordinates: [a, b, c],
        width: 6,
        border: { color: 'white', width: 2 },
        segmentColors: ['green', 'red'],
      },
    ])
    const features = JSON.parse(linesGeoJSON(lines, color)).features
    expect(
      features.map((feature: { properties: { group: string; color: string; width: number } }) => feature.properties),
    ).toEqual([
      { polylineId: 'traffic', join: 'round', order: 0, group: 'border|round', color: 'white', width: 10 },
      { polylineId: 'traffic', join: 'round', order: 0, group: 'round|solid', color: 'green', width: 6 },
      { polylineId: 'traffic', join: 'round', order: 0, group: 'round|solid', color: 'red', width: 6 },
    ])
    expect(features[1].geometry.coordinates).toEqual([
      [a.longitude, a.latitude],
      [b.longitude, b.latitude],
    ])
  })

  it('draws a geodesic line through points along the great circle', () => {
    const lines = resolvePolylines([
      {
        id: 'flight',
        coordinates: [
          { latitude: 48.2, longitude: 16.4 },
          { latitude: 40.7, longitude: -74 },
        ],
        geodesic: true,
      },
    ])
    const [feature] = JSON.parse(linesGeoJSON(lines, color)).features
    expect(feature.geometry.coordinates.length).toBeGreaterThan(10)
  })
})
