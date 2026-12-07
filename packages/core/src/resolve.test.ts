import { describe, expect, it } from 'vitest'
import { DEFAULT_CLUSTER_STYLE, DEFAULT_GESTURES, DEFAULT_POINT_STYLE, NO_INSETS } from './defaults'
import {
  resolveClustering,
  resolveMapViewOptions,
  resolveMarkerIcons,
  resolveUserLocation,
  validMarkers,
} from './resolve'
import type { MapMarker } from './types/markers'

const vienna: MapMarker = { id: 'a', coordinate: { latitude: 48.2082, longitude: 16.3738 } }
const offGlobe: MapMarker = { id: 'b', coordinate: { latitude: 91, longitude: 10 } }
const notANumber: MapMarker = { id: 'c', coordinate: { latitude: Number.NaN, longitude: 10 } }

describe('resolveMapViewOptions', () => {
  it('fills every default from nothing', () => {
    expect(resolveMapViewOptions({})).toEqual({
      camera: null,
      markers: [],
      selectedMarkerId: null,
      polylines: [],
      markerIcons: [],
      pointStyle: DEFAULT_POINT_STYLE,
      clustering: null,
      gestures: DEFAULT_GESTURES,
      userLocation: { visible: false, color: null },
      insets: NO_INSETS,
      attribution: true,
      onCameraChange: undefined,
      onMarkerPress: undefined,
      onMapPress: undefined,
      onPolylinePress: undefined,
      polygons: [],
      onPolygonPress: undefined,
    })
  })

  it('merges partial groups over their defaults', () => {
    const resolved = resolveMapViewOptions({
      gestures: { pitch: true, rotate: false },
      pointStyle: { color: '#000' },
      attribution: false,
    })
    expect(resolved.gestures).toEqual({ pan: true, zoom: true, rotate: false, pitch: true })
    expect(resolved.pointStyle).toEqual({ ...DEFAULT_POINT_STYLE, color: '#000' })
    expect(resolved.attribution).toBe(false)
  })
})

describe('validMarkers', () => {
  it('drops markers off the globe and keeps the same array when all are valid', () => {
    expect(validMarkers([vienna, offGlobe, notANumber])).toEqual([vienna])
    const all = [vienna]
    expect(validMarkers(all)).toBe(all)
  })
})

describe('resolveClustering', () => {
  it('is off unless asked, the defaults for true', () => {
    expect(resolveClustering(undefined)).toBeNull()
    expect(resolveClustering(false)).toBeNull()
    expect(resolveClustering(true)).toBe(DEFAULT_CLUSTER_STYLE)
  })

  it('sorts given steps smallest first and keeps the default steps when none are given', () => {
    const steps = [
      { minCount: 50, diameter: 60, color: 'red' },
      { minCount: 1, diameter: 40, color: 'blue' },
    ]
    expect(resolveClustering({ steps })?.steps.map((s) => s.minCount)).toEqual([1, 50])
    expect(resolveClustering({ radius: 30, steps: [] })).toEqual({ ...DEFAULT_CLUSTER_STYLE, radius: 30 })
  })
})

describe('resolveUserLocation', () => {
  it('shows the dot for true or an object, unless the object hides it', () => {
    expect(resolveUserLocation(true)).toEqual({ visible: true, color: null })
    expect(resolveUserLocation({ color: '#1777F2' })).toEqual({ visible: true, color: '#1777F2' })
    expect(resolveUserLocation({ visible: false, color: 'red' })).toEqual({ visible: false, color: 'red' })
  })
})

describe('resolveMarkerIcons', () => {
  it('fills icon defaults and keeps the first icon of a name', () => {
    const icons = resolveMarkerIcons([
      { name: 'bar', shape: 'circle', size: 24, fillColor: 'red', glyph: { sfSymbol: 'wineglass' } },
      { name: 'bar', shape: 'roundedSquare', size: 30, fillColor: 'blue' },
    ])
    expect(icons).toEqual([
      {
        name: 'bar',
        shape: 'circle',
        size: 24,
        fillColor: 'red',
        borderColor: '#FFFFFF',
        borderWidth: 2,
        glyph: { sfSymbol: 'wineglass' },
        glyphColor: '#FFFFFF',
      },
    ])
  })
})
