// Polylines as MapLibre data: every line is features in one GeoJSON source (its border, then a
// feature per colour run), drawn by line layers under the markers. Colour, width, join and order
// are read from each feature; a dash and a cap can't be (MapLibre styles them per layer), so
// lines share a layer per cap and dash. The common groups are always in the style, so a new line
// changes the source alone; a cap or custom dash the style lacks adds layers and reloads it once.
import { POLYLINE_DASHES, greatCirclePath } from '@gugell/nitro-ui-maps'
import type { MapCoordinate, MapLineCap, ResolvedMapPolyline } from '@gugell/nitro-ui-maps'
import type { LineGroup, MapLayer, MapStyle, StyleColor } from './types'

/** The source of every polyline. */
export const LINES_SOURCE = 'nitro-maps-lines'

const BORDER_LAYER_PREFIX = 'nitro-maps-line-border-'
const LINE_LAYER_PREFIX = 'nitro-maps-line-'

/** Groups always in the style: round solid, dashed and dotted lines (and round borders). */
export const BASE_LINE_GROUPS: readonly LineGroup[] = [
  { cap: 'round', dash: null },
  { cap: 'round', dash: POLYLINE_DASHES.dashed },
  { cap: 'round', dash: POLYLINE_DASHES.dotted },
]

/** A group's key: its cap and dash. */
export const lineGroupKey = (group: LineGroup): string => `${group.cap}|${group.dash?.join(',') ?? 'solid'}`

/** The groups these lines need, the base ones first, each once. */
export function lineGroups(polylines: readonly ResolvedMapPolyline[]): readonly LineGroup[] {
  const groups = new Map<string, LineGroup>(BASE_LINE_GROUPS.map((group) => [lineGroupKey(group), group]))
  for (const line of polylines) {
    const group: LineGroup = { cap: line.cap, dash: line.dash }
    const key = lineGroupKey(group)
    if (!groups.has(key)) groups.set(key, group)
  }
  return [...groups.values()]
}

/** The caps these groups use, each once: borders are solid, so they group by cap alone. */
const capsOf = (groups: readonly LineGroup[]): MapLineCap[] => [...new Set(groups.map((group) => group.cap))]

/** The line layers, bottom to top: every border under every line. */
export function lineLayers(groups: readonly LineGroup[]): MapLayer[] {
  const borders: MapLayer[] = capsOf(groups).map((cap) => ({
    id: `${BORDER_LAYER_PREFIX}${cap}`,
    type: 'line',
    source: LINES_SOURCE,
    filter: ['==', ['get', 'group'], `border|${cap}`],
    layout: { 'line-cap': cap, 'line-join': ['get', 'join'], 'line-sort-key': ['get', 'order'] },
    paint: { 'line-color': ['get', 'color'], 'line-width': ['get', 'width'] },
  }))
  const lines: MapLayer[] = groups.map((group) => {
    const key = lineGroupKey(group)
    return {
      id: `${LINE_LAYER_PREFIX}${key}`,
      type: 'line',
      source: LINES_SOURCE,
      filter: ['==', ['get', 'group'], key],
      layout: { 'line-cap': group.cap, 'line-join': ['get', 'join'], 'line-sort-key': ['get', 'order'] },
      paint: {
        'line-color': ['get', 'color'],
        'line-width': ['get', 'width'],
        ...(group.dash ? { 'line-dasharray': [...group.dash] } : {}),
      },
    }
  })
  return [...borders, ...lines]
}

/** The line layer ids a press is tested against, top first: lines, then their borders. */
export function pressableLineLayerIds(groups: readonly LineGroup[]): string[] {
  const ids = lineLayers(groups).map((layer) => layer.id)
  // A fresh array from map; not toReversed, which older Hermes builds lack.
  // oxlint-disable-next-line unicorn/no-array-reverse
  return ids.reverse()
}

/** The style with the lines source (empty: the native map fills it) and its layers on top of the style's own. */
export function withLineLayers(style: MapStyle, groups: readonly LineGroup[]): MapStyle {
  return {
    ...style,
    sources: {
      ...style.sources,
      [LINES_SOURCE]: { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
    },
    layers: [...style.layers, ...lineLayers(groups)],
  }
}

/** A GeoJSON line string, `[longitude, latitude]` pairs. */
const lineString = (coordinates: readonly MapCoordinate[], geodesic: boolean) => ({
  type: 'LineString',
  coordinates: (geodesic ? greatCirclePath(coordinates) : coordinates).map((point) => [
    point.longitude,
    point.latitude,
  ]),
})

/** The lines source's GeoJSON: per line its border (when it has one), then a feature per colour run. */
export function linesGeoJSON(polylines: readonly ResolvedMapPolyline[], color: StyleColor): string {
  const features: unknown[] = []
  polylines.forEach((line, order) => {
    const group = lineGroupKey({ cap: line.cap, dash: line.dash })
    const common = { polylineId: line.id, join: line.join, order }
    if (line.border) {
      features.push({
        type: 'Feature',
        geometry: lineString(line.coordinates, line.geodesic),
        properties: {
          ...common,
          group: `border|${line.cap}`,
          color: color(line.border.color),
          width: line.width + line.border.width * 2,
        },
      })
    }
    for (const run of line.runs) {
      features.push({
        type: 'Feature',
        geometry: lineString(run.coordinates, line.geodesic),
        properties: { ...common, group, color: color(run.color), width: line.width },
      })
    }
  })
  return JSON.stringify({ type: 'FeatureCollection', features })
}
