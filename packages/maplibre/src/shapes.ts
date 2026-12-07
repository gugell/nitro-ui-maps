// Polygons as MapLibre data: one GeoJSON source holds each polygon's fill and, when it has one, its
// outline. The fill layer reads colour, opacity and order from each feature. An outline's dash is
// per layer in MapLibre, so outlines share a layer per dash: solid, dashed and dotted are always in
// the style, and a custom dash adds a layer (and reloads the style once). Every shape draws under
// every line.
import { POLYLINE_DASHES } from '@gugell/nitro-ui-maps'
import type { MapCoordinate, ResolvedMapPolygon } from '@gugell/nitro-ui-maps'
import type { MapLayer, MapStyle, StyleColor } from './types'

/** The source of every polygon. */
export const SHAPES_SOURCE = 'nitro-maps-shapes'

/** The fill layer: what a press on a polygon is tested against. */
export const SHAPE_FILL_LAYER = 'nitro-maps-shape-fill'

const OUTLINE_LAYER_PREFIX = 'nitro-maps-shape-outline-'

/** Outline dashes always in the style: solid, dashed and dotted. */
export const BASE_OUTLINE_DASHES: readonly (readonly number[] | null)[] = [
  null,
  POLYLINE_DASHES.dashed,
  POLYLINE_DASHES.dotted,
]

/** An outline dash's key. */
export const outlineKey = (dash: readonly number[] | null): string => dash?.join(',') ?? 'solid'

/** The outline dashes these polygons need, the base ones first, each once. */
export function outlineDashes(polygons: readonly ResolvedMapPolygon[]): readonly (readonly number[] | null)[] {
  const dashes = new Map(BASE_OUTLINE_DASHES.map((dash) => [outlineKey(dash), dash]))
  for (const shape of polygons)
    if (!dashes.has(outlineKey(shape.strokeDash))) dashes.set(outlineKey(shape.strokeDash), shape.strokeDash)
  return [...dashes.values()]
}

/** The shape layers, bottom to top: the fills, then an outline layer per dash. */
export function shapeLayers(dashes: readonly (readonly number[] | null)[]): MapLayer[] {
  const fill: MapLayer = {
    id: SHAPE_FILL_LAYER,
    type: 'fill',
    source: SHAPES_SOURCE,
    filter: ['==', ['get', 'kind'], 'fill'],
    layout: { 'fill-sort-key': ['get', 'order'] },
    paint: { 'fill-color': ['get', 'color'], 'fill-opacity': ['get', 'opacity'] },
  }
  const outlines: MapLayer[] = dashes.map((dash) => {
    const key = outlineKey(dash)
    return {
      id: `${OUTLINE_LAYER_PREFIX}${key}`,
      type: 'line',
      source: SHAPES_SOURCE,
      filter: ['==', ['get', 'kind'], `outline|${key}`],
      layout: { 'line-cap': 'round', 'line-join': 'round', 'line-sort-key': ['get', 'order'] },
      paint: {
        'line-color': ['get', 'color'],
        'line-width': ['get', 'width'],
        ...(dash ? { 'line-dasharray': [...dash] } : {}),
      },
    }
  })
  return [fill, ...outlines]
}

/** The style with the shapes source (empty: the native map fills it) and its layers on top of the style's own. */
export function withShapeLayers(style: MapStyle, dashes: readonly (readonly number[] | null)[]): MapStyle {
  return {
    ...style,
    sources: {
      ...style.sources,
      [SHAPES_SOURCE]: { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
    },
    layers: [...style.layers, ...shapeLayers(dashes)],
  }
}

const positions = (ring: readonly MapCoordinate[]) => ring.map((point) => [point.longitude, point.latitude])

/** The shapes source's GeoJSON: per polygon its fill, then its outline when it has one. */
export function shapesGeoJSON(polygons: readonly ResolvedMapPolygon[], color: StyleColor): string {
  const features: unknown[] = []
  polygons.forEach((shape, order) => {
    features.push({
      type: 'Feature',
      geometry: { type: 'Polygon', coordinates: shape.rings.map(positions) },
      properties: {
        polygonId: shape.id,
        kind: 'fill',
        order,
        color: color(shape.fillColor),
        opacity: shape.fillOpacity,
      },
    })
    if (shape.strokeWidth > 0) {
      features.push({
        type: 'Feature',
        geometry: { type: 'MultiLineString', coordinates: shape.rings.map(positions) },
        properties: {
          polygonId: shape.id,
          kind: `outline|${outlineKey(shape.strokeDash)}`,
          order,
          color: color(shape.strokeColor),
          width: shape.strokeWidth,
        },
      })
    }
  })
  return JSON.stringify({ type: 'FeatureCollection', features })
}
