import { describe, expect, it } from 'vitest'
import { DEFAULT_CLUSTER_STYLE, DEFAULT_GESTURES } from './defaults'
import { resolvePolylines } from './polylines'
import { NO_CAPABILITIES, createMapEngine, getMapEngine, unsupportedOptions } from './engine'
import { resolveMarkerIcons, resolveUserLocation } from './resolve'

const View = () => null

describe('createMapEngine', () => {
  it('fills undeclared capabilities as off, names it by its id, and freezes it', () => {
    const engine = createMapEngine({ id: 'apple-maps', capabilities: { rotation: true }, View })
    expect(engine.capabilities).toEqual({ ...NO_CAPABILITIES, rotation: true })
    expect(engine.name).toBe('apple-maps')
    expect(Object.isFrozen(engine)).toBe(true)
    expect(Object.isFrozen(engine.capabilities)).toBe(true)
  })

  it('rejects an id that is not kebab-case', () => {
    expect(() => createMapEngine({ id: 'Apple Maps', View })).toThrow(/kebab-case/)
  })
})

describe('getMapEngine', () => {
  const basic = createMapEngine({ id: 'basic', View })
  const clusters = createMapEngine({ id: 'clusters', capabilities: { clustering: true }, View })
  const full = createMapEngine({
    id: 'full',
    capabilities: { clustering: true, userLocation: true, glyphs: ['sfSymbol'] },
    View,
  })

  it('picks the engine that has the most of what the map needs', () => {
    expect(getMapEngine([basic, clusters, full], { needs: ['clustering', 'userLocation'] })).toBe(full)
    expect(getMapEngine([basic, clusters], { glyphs: ['sfSymbol'], needs: ['clustering'] })).toBe(clusters)
  })

  it('prefers the earlier engine on a tie, and the first with no filter', () => {
    expect(getMapEngine([clusters, full], { needs: ['clustering'] })).toBe(clusters)
    expect(getMapEngine([basic, full])).toBe(basic)
  })

  it('never filters every engine out, and is undefined only for none', () => {
    expect(getMapEngine([basic], { needs: ['pitch'] })).toBe(basic)
    expect(getMapEngine([], { needs: ['pitch'] })).toBeUndefined()
  })
})

const route = resolvePolylines([
  {
    id: 'route',
    coordinates: [
      { latitude: 48.2, longitude: 16.37 },
      { latitude: 48.21, longitude: 16.38 },
    ],
    pattern: 'dashed',
    border: { color: 'white', width: 2 },
  },
])

describe('unsupportedOptions', () => {
  it('names each option the engine would ignore', () => {
    const options = {
      clustering: DEFAULT_CLUSTER_STYLE,
      gestures: { ...DEFAULT_GESTURES, pitch: true },
      userLocation: resolveUserLocation(true),
      markerIcons: resolveMarkerIcons([
        {
          name: 'x',
          shape: 'circle',
          size: 20,
          fillColor: 'red',
          glyph: { sfSymbol: 'star', androidDrawable: 'ic_star' },
        },
      ]),
      polylines: route,
      onPolylinePress: undefined,
      polygons: [],
      onPolygonPress: undefined,
    }
    expect(unsupportedOptions(options, { ...NO_CAPABILITIES, rotation: true, glyphs: ['sfSymbol'] })).toEqual([
      'clustering is not supported: markers show unclustered',
      'pitch is not supported',
      "the user's location is not supported",
      'androidDrawable glyphs are not drawn',
      'polylines are not drawn',
    ])
  })

  it('names the polyline features an engine with lines lacks', () => {
    const options = {
      clustering: null,
      gestures: DEFAULT_GESTURES,
      userLocation: resolveUserLocation(false),
      markerIcons: [],
      polylines: route,
      onPolylinePress: () => {},
      polygons: [],
      onPolygonPress: undefined,
    }
    const lines = { ...NO_CAPABILITIES, rotation: true, polylines: true, polylineFeatures: ['border' as const] }
    expect(unsupportedOptions(options, lines)).toEqual([
      'polyline patterns are not drawn: lines show solid',
      'polyline presses are not reported',
    ])
  })

  it('says nothing when the engine draws it all', () => {
    const options = {
      clustering: null,
      gestures: DEFAULT_GESTURES,
      userLocation: resolveUserLocation(false),
      markerIcons: [],
      polylines: [],
      onPolylinePress: undefined,
      polygons: [],
      onPolygonPress: undefined,
    }
    expect(unsupportedOptions(options, { ...NO_CAPABILITIES, rotation: true })).toEqual([])
  })
})
