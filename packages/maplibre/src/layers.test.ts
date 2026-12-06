import { describe, expect, it } from 'vitest'
import { DEFAULT_CLUSTER_STYLE, DEFAULT_POINT_STYLE } from '@gugell/nitro-ui-maps'
import type { MapMarker } from '@gugell/nitro-ui-maps'
import { MARKER_LAYERS, MARKERS_SOURCE, SELECTED_SOURCE, markerLayers, markerSources, withMarkerLayers } from './layers'
import { markerLayerPaints } from './paint'
import type { MapStyle } from './types'

const asIs = (color: string | number) => String(color)
const vienna: MapMarker = { id: 'a', coordinate: { latitude: 48.2082, longitude: 16.3738 }, icon: 'pin-a', properties: { category: 'bars' } }
const graz: MapMarker = { id: 'b', coordinate: { latitude: 47.0707, longitude: 15.4395 } }
const flat = markerLayerPaints({ pointStyle: DEFAULT_POINT_STYLE, clustering: null }, {}, asIs)
const clustered = markerLayerPaints({ pointStyle: DEFAULT_POINT_STYLE, clustering: DEFAULT_CLUSTER_STYLE }, {}, asIs)

describe('markerSources', () => {
  it('puts the selected marker in its own source', () => {
    const { markers, selected } = markerSources([vienna, graz], 'a')
    expect(markers.features.map((f) => f.id)).toEqual(['b'])
    expect(selected.features).toEqual([
      { type: 'Feature', id: 'a', geometry: { type: 'Point', coordinates: [16.3738, 48.2082] }, properties: { category: 'bars', markerId: 'a', selected: true, icon: 'pin-a' } },
    ])
  })

  it('leaves the icon out of a marker without one, so the circle layer draws it', () => {
    expect(markerSources([graz], null).markers.features[0]?.properties).toEqual({ markerId: 'b', selected: false })
  })
})

describe('markerLayers', () => {
  it('draws clusters under the points only when clustering is on', () => {
    expect(markerLayers(flat).map((l) => l.id)).toEqual([MARKER_LAYERS.points, MARKER_LAYERS.icons, MARKER_LAYERS.selectedPoint, MARKER_LAYERS.selectedIcon])
    const layers = markerLayers(clustered)
    expect(layers.map((l) => l.id)).toEqual([MARKER_LAYERS.clusters, MARKER_LAYERS.clusterCount, MARKER_LAYERS.points, MARKER_LAYERS.icons, MARKER_LAYERS.selectedPoint, MARKER_LAYERS.selectedIcon])
    expect(layers[2]?.filter).toEqual(['all', ['!', ['has', 'point_count']], ['!', ['has', 'icon']]])
  })
})

describe('withMarkerLayers', () => {
  it('adds the marker sources and layers on top of the base style', () => {
    const base: MapStyle = { version: 8, sources: { osm: { type: 'raster' } }, layers: [{ id: 'osm-tiles', type: 'raster', source: 'osm' }] }
    const style = withMarkerLayers(base, clustered)
    expect(Object.keys(style.sources)).toEqual(['osm', MARKERS_SOURCE, SELECTED_SOURCE])
    expect(style.sources[MARKERS_SOURCE]).toMatchObject({ type: 'geojson', cluster: true, clusterRadius: 50, clusterMaxZoom: 14 })
    expect(style.layers[0]).toMatchObject({ id: 'osm-tiles' })
    expect(style.layers).toHaveLength(7)
  })
})
