import { describe, expect, it } from 'vitest'
import { DEFAULT_POLYGON } from './defaults'
import { unsupportedOptions } from './engine'
import { closedRing, resolvePolygon, resolvePolygons } from './polygons'
import { resolveMapViewOptions } from './resolve'
import { circleShape, regionShape } from './shapeFactories'
import { NO_CAPABILITIES } from './engine'

const a = { latitude: 48.2, longitude: 16.37 }
const b = { latitude: 48.21, longitude: 16.38 }
const c = { latitude: 48.22, longitude: 16.36 }

describe('polygons', () => {
  it('close rings, and drop ones with fewer than three points', () => {
    expect(closedRing([a, b, c])).toEqual([a, b, c, a])
    expect(closedRing([a, b, c, a])).toEqual([a, b, c, a])
    expect(closedRing([a, b, a])).toBeNull()
    expect(closedRing([a, b, { latitude: 99, longitude: 0 }])).toBeNull()
  })

  it('apply defaults: the fill colour outlines, a quarter opacity', () => {
    expect(resolvePolygon({ id: 'p', coordinates: [a, b, c] })).toEqual({
      id: 'p',
      rings: [[a, b, c, a]],
      fillColor: DEFAULT_POLYGON.fillColor,
      fillOpacity: 0.25,
      strokeColor: DEFAULT_POLYGON.fillColor,
      strokeWidth: 2,
      strokeDash: null,
      features: [],
    })
  })

  it('keep valid holes, clamp opacity and list the features used', () => {
    const shape = resolvePolygon({
      id: 'p',
      coordinates: [a, b, c],
      holes: [
        [a, b, c],
        [a, b],
      ],
      fillOpacity: 3,
      strokePattern: 'dashed',
    })
    expect(shape?.rings).toHaveLength(2)
    expect(shape?.fillOpacity).toBe(1)
    expect(shape?.features).toEqual(['holes', 'strokePattern'])
    expect(
      resolvePolygon({ id: 'q', coordinates: [a, b, c], strokeWidth: 0, strokePattern: 'dashed' })?.strokeDash,
    ).toBeNull()
  })

  it('skip shapes without an area and repeated ids', () => {
    expect(
      resolvePolygons([
        { id: 'x', coordinates: [a, b] },
        { id: 'p', coordinates: [a, b, c] },
        { id: 'p', coordinates: [c, b, a] },
      ]).map((s) => s.id),
    ).toEqual(['p'])
  })

  it('come from the factories', () => {
    expect(circleShape('c', a, 200, { fillColor: '#00FF00' }).coordinates).toHaveLength(65)
    expect(
      resolvePolygon(regionShape('r', { latitude: 48, longitude: 16, latitudeDelta: 1, longitudeDelta: 1 }))?.rings[0],
    ).toHaveLength(5)
  })

  it('warn on engines that lack them', () => {
    const options = resolveMapViewOptions({
      polygons: [{ id: 'p', coordinates: [a, b, c], holes: [[a, b, c]] }],
      onPolygonPress: () => {},
    })
    expect(unsupportedOptions(options, NO_CAPABILITIES)).toContain('polygons are not drawn')
    expect(
      unsupportedOptions(options, { ...NO_CAPABILITIES, rotation: true, polygons: true, polygonFeatures: ['press'] }),
    ).toEqual(['polygon holes are not cut: areas show filled'])
  })
})
