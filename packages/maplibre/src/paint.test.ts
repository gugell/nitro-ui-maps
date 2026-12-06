import { describe, expect, it } from 'vitest'
import { DEFAULT_POINT_STYLE } from '@gugell/nitro-ui-maps'
import type { MapClusterStyle } from '@gugell/nitro-ui-maps'
import { clusterLayerPaints, markerLayerPaints } from './paint'

const asIs = (color: string | number) => String(color)

// Yayando's cluster look, said in the shared options: the same paint its React Native map draws.
const yayandoClusters: MapClusterStyle = {
  radius: 52,
  maxZoom: 15,
  steps: [
    { minCount: 1, diameter: 44, color: '#F35F86' },
    { minCount: 10, diameter: 56, color: '#E14E79' },
    { minCount: 50, diameter: 68, color: '#B73562' },
  ],
  borderColor: '#FFFFFF',
  borderWidth: 3,
  textColor: '#FFFFFF',
  textSize: 13,
}

describe('clusterLayerPaints', () => {
  it('turns steps into step expressions over the point count', () => {
    const paints = clusterLayerPaints(yayandoClusters, asIs, ['Noto Sans Regular'])
    expect(paints.circle.paint).toEqual({
      'circle-color': ['step', ['get', 'point_count'], '#F35F86', 10, '#E14E79', 50, '#B73562'],
      'circle-radius': ['step', ['get', 'point_count'], 22, 10, 28, 50, 34],
      'circle-stroke-color': '#FFFFFF',
      'circle-stroke-width': 3,
    })
    expect(paints.count.layout).toEqual({
      'text-field': ['to-string', ['get', 'point_count_abbreviated']],
      'text-size': 13,
      'text-font': ['Noto Sans Regular'],
      'text-allow-overlap': true,
    })
  })

  it('uses plain values for a single step', () => {
    const paints = clusterLayerPaints(
      { ...yayandoClusters, steps: [{ minCount: 1, diameter: 40, color: 'red' }] },
      asIs,
      [],
    )
    expect(paints.circle.paint).toMatchObject({ 'circle-color': 'red', 'circle-radius': 20 })
  })
})

describe('markerLayerPaints', () => {
  it('merges the engine overrides over the built paint', () => {
    const paints = markerLayerPaints(
      { pointStyle: DEFAULT_POINT_STYLE, clustering: yayandoClusters },
      {
        layers: {
          clusterCount: { paint: { 'text-halo-width': 1 } },
          point: { paint: { 'circle-color': ['get', 'tint'] } },
        },
      },
      asIs,
    )
    expect(paints.cluster?.count.paint).toEqual({ 'text-color': '#FFFFFF', 'text-halo-width': 1 })
    expect(paints.point.paint?.['circle-color']).toEqual(['get', 'tint'])
    expect(paints.point.paint?.['circle-radius']).toBe(8)
  })

  it('has no cluster paint when clustering is off', () => {
    expect(markerLayerPaints({ pointStyle: DEFAULT_POINT_STYLE, clustering: null }, {}, asIs).cluster).toBeNull()
  })
})
