import { describe, expect, it } from 'bun:test'
import { MARKER_LAYERS, MARKERS_SOURCE, SELECTED_SOURCE, markerLayers, markerSources, withMarkerLayers } from './markers'
import { regionForZoom, zoomForRegion } from './region'
import type { MapClusterOptions, MapMarker, MapStyle } from './types'

const vienna: MapMarker = { id: 'a', coordinate: { latitude: 48.2082, longitude: 16.3738 }, image: 'pin-a', properties: { category: 'bars' } }
const graz: MapMarker = { id: 'b', coordinate: { latitude: 47.0707, longitude: 15.4395 } }
const broken: MapMarker = { id: 'c', coordinate: { latitude: Number.NaN, longitude: 10 } }
const cluster: MapClusterOptions = { radius: 52, maxZoom: 15, circlePaint: { 'circle-color': '#f00' }, countLayout: { 'text-field': '{point_count}' }, countPaint: {} }

describe('markerSources', () => {
  it('puts the picked marker in its own source and drops markers off the globe', () => {
    const { markers, selected } = markerSources([vienna, graz, broken], 'a')
    expect(markers.features.map((f) => f.id)).toEqual(['b'])
    expect(selected.features).toEqual([
      { type: 'Feature', id: 'a', geometry: { type: 'Point', coordinates: [16.3738, 48.2082] }, properties: { category: 'bars', markerId: 'a', selected: true, image: 'pin-a' } },
    ])
  })

  it('leaves the image out of a marker without one, so the circle layer draws it', () => {
    const { markers } = markerSources([graz], null)
    expect(markers.features[0]?.properties).toEqual({ markerId: 'b', selected: false })
  })
})

describe('markerLayers', () => {
  it('draws clusters under the points only when clustering is on', () => {
    expect(markerLayers({}).map((l) => l.id)).toEqual([MARKER_LAYERS.points, MARKER_LAYERS.images, MARKER_LAYERS.selectedPoint, MARKER_LAYERS.selectedImage])
    const clustered = markerLayers({ cluster })
    expect(clustered.map((l) => l.id)).toEqual([MARKER_LAYERS.clusters, MARKER_LAYERS.clusterCount, MARKER_LAYERS.points, MARKER_LAYERS.images, MARKER_LAYERS.selectedPoint, MARKER_LAYERS.selectedImage])
    expect(clustered[2]?.filter).toEqual(['all', ['!', ['has', 'point_count']], ['!', ['has', 'image']]])
  })
})

describe('withMarkerLayers', () => {
  it('adds the marker sources and layers on top of the base style', () => {
    const base: MapStyle = { version: 8, sources: { osm: { type: 'raster' } }, layers: [{ id: 'osm-tiles', type: 'raster', source: 'osm' }] }
    const style = withMarkerLayers(base, { cluster })
    expect(Object.keys(style.sources)).toEqual(['osm', MARKERS_SOURCE, SELECTED_SOURCE])
    expect(style.sources[MARKERS_SOURCE]).toMatchObject({ type: 'geojson', cluster: true, clusterRadius: 52, clusterMaxZoom: 15 })
    expect(style.layers[0]).toMatchObject({ id: 'osm-tiles' })
    expect(style.layers).toHaveLength(7)
  })
})

describe('region ↔ zoom', () => {
  it('round-trips a camera through its region', () => {
    const size = { width: 390, height: 844 }
    const camera = { latitude: 48.2082, longitude: 16.3738, zoom: 13 }
    const region = regionForZoom(camera, size)
    expect(region.longitudeDelta).toBeCloseTo((390 / (512 * 2 ** 13)) * 360, 10)
    // The region fits exactly by both spans, so its zoom comes back.
    expect(zoomForRegion(region, size).zoom).toBeCloseTo(13, 6)
  })
})
