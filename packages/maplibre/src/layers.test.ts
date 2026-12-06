import { describe, expect, it, vi } from 'vitest'
import { DEFAULT_CLUSTER_STYLE, DEFAULT_POINT_STYLE } from '@gugell/nitro-ui-maps'
import type { MapMarker } from '@gugell/nitro-ui-maps'
import {
  MARKER_LAYERS,
  MARKERS_SOURCE,
  SELECTED_SOURCE,
  markerLayerFilters,
  markerLayers,
  markersGeoJSON,
  withMarkerLayers,
} from './layers'
import { changedSources } from './useSourceUpdates'
import { markerLayerPaints } from './paint'
import type { MapStyle } from './types'

const asIs = (color: string | number) => String(color)
const vienna: MapMarker = {
  id: 'a',
  coordinate: { latitude: 48.2082, longitude: 16.3738 },
  icon: 'pin-a',
  properties: { category: 'bars' },
}
const graz: MapMarker = { id: 'b', coordinate: { latitude: 47.0707, longitude: 15.4395 } }
const flat = markerLayerPaints({ pointStyle: DEFAULT_POINT_STYLE, clustering: null }, {}, asIs)
const clustered = markerLayerPaints({ pointStyle: DEFAULT_POINT_STYLE, clustering: DEFAULT_CLUSTER_STYLE }, {}, asIs)

describe('markersGeoJSON', () => {
  it('writes every marker as a point feature', () => {
    expect(JSON.parse(markersGeoJSON([vienna], true))).toEqual({
      type: 'FeatureCollection',
      features: [
        {
          type: 'Feature',
          id: 'a',
          geometry: { type: 'Point', coordinates: [16.3738, 48.2082] },
          properties: { category: 'bars', markerId: 'a', selected: true, icon: 'pin-a' },
        },
      ],
    })
  })

  it('leaves the icon out of a marker without one, so the circle layer draws it', () => {
    expect(JSON.parse(markersGeoJSON([graz], false)).features[0].properties).toEqual({ markerId: 'b', selected: false })
  })

  it('draws the selected marker with its selectedIcon, and the others with their icon', () => {
    const pin: MapMarker = { ...graz, icon: 'pin', selectedIcon: 'pin-big' }
    expect(JSON.parse(markersGeoJSON([pin], true)).features[0].properties.icon).toBe('pin-big')
    expect(JSON.parse(markersGeoJSON([pin], false)).features[0].properties.icon).toBe('pin')
  })

  it('keeps the selected marker in the source of every marker', () => {
    expect(JSON.parse(markersGeoJSON([vienna, graz], false)).features.map((f: { id: string }) => f.id)).toEqual([
      'a',
      'b',
    ])
  })

  it('serializes a marker object once, and a new object again', () => {
    const stringify = vi.spyOn(JSON, 'stringify')
    const marker: MapMarker = { id: 'c', coordinate: { latitude: 1, longitude: 2 } }
    markersGeoJSON([marker], false)
    markersGeoJSON([marker, marker], false)
    expect(stringify).toHaveBeenCalledTimes(1)
    markersGeoJSON([{ ...marker }], false)
    expect(stringify).toHaveBeenCalledTimes(2)
    stringify.mockRestore()
  })

  it('writes an empty collection that parses', () => {
    expect(JSON.parse(markersGeoJSON([], true))).toEqual({ type: 'FeatureCollection', features: [] })
  })
})

describe('markerLayerFilters', () => {
  it('hides the selected marker from the layers that draw every marker', () => {
    const [points, icons] = markerLayerFilters(true, 'a')
    expect(points).toEqual({
      layerId: MARKER_LAYERS.points,
      filterJSON: JSON.stringify([
        'all',
        ['!', ['has', 'point_count']],
        ['!', ['has', 'icon']],
        ['!=', ['get', 'markerId'], 'a'],
      ]),
    })
    expect(icons?.layerId).toBe(MARKER_LAYERS.icons)
  })

  it('is the plain icon test with nothing selected and no clusters', () => {
    expect(markerLayerFilters(false, null).map((f) => JSON.parse(f.filterJSON))).toEqual([
      ['!', ['has', 'icon']],
      ['has', 'icon'],
    ])
  })

  it('matches the filters the layers start with', () => {
    const layers = markerLayers(clustered)
    const filters = markerLayerFilters(true, null)
    expect(filters.map((f) => JSON.parse(f.filterJSON))).toEqual(
      filters.map((f) => layers.find((l) => l.id === f.layerId)?.filter),
    )
  })
})

describe('changedSources', () => {
  it('sends only sources whose data differs from what was sent', () => {
    const sent = new Map([
      ['m', 'A'],
      ['s', 'B'],
    ])
    expect(
      changedSources(
        [
          { sourceId: 'm', geoJSON: 'A' },
          { sourceId: 's', geoJSON: 'C' },
        ],
        sent,
      ),
    ).toEqual([{ sourceId: 's', geoJSON: 'C' }])
    expect(changedSources([{ sourceId: 'new', geoJSON: 'A' }], sent)).toHaveLength(1)
  })
})

describe('markerLayers', () => {
  it('draws clusters under the points only when clustering is on', () => {
    expect(markerLayers(flat).map((l) => l.id)).toEqual([
      MARKER_LAYERS.points,
      MARKER_LAYERS.icons,
      MARKER_LAYERS.selectedPoint,
      MARKER_LAYERS.selectedIcon,
    ])
    const layers = markerLayers(clustered)
    expect(layers.map((l) => l.id)).toEqual([
      MARKER_LAYERS.clusters,
      MARKER_LAYERS.clusterCount,
      MARKER_LAYERS.points,
      MARKER_LAYERS.icons,
      MARKER_LAYERS.selectedPoint,
      MARKER_LAYERS.selectedIcon,
    ])
    expect(layers[2]?.filter).toEqual(['all', ['!', ['has', 'point_count']], ['!', ['has', 'icon']]])
  })
})

describe('withMarkerLayers', () => {
  it('adds the marker sources and layers on top of the base style', () => {
    const base: MapStyle = {
      version: 8,
      sources: { osm: { type: 'raster' } },
      layers: [{ id: 'osm-tiles', type: 'raster', source: 'osm' }],
    }
    const style = withMarkerLayers(base, clustered)
    expect(Object.keys(style.sources)).toEqual(['osm', MARKERS_SOURCE, SELECTED_SOURCE])
    expect(style.sources[MARKERS_SOURCE]).toMatchObject({
      type: 'geojson',
      cluster: true,
      clusterRadius: 50,
      clusterMaxZoom: 14,
    })
    expect(style.layers[0]).toMatchObject({ id: 'osm-tiles' })
    expect(style.layers).toHaveLength(7)
  })
})
