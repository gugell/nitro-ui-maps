// The shared options as MapLibre paint: a point style, cluster steps and colours become circle and
// symbol layer paint. The engine's layer overrides are merged last, for what the options can't say.
// Pure; colours go through `color` (cssColor in the app) so this runs without the renderer.
import type { MapClusterStyle, MapPointStyle, ResolvedMapViewOptions } from '@gugell/nitro-ui-maps'
import type {
  ClusterLayerPaints,
  MapLibreEngineOptions,
  MapLibreLayerOverride,
  MarkerLayerPaints,
  StyleColor,
} from './types'

/** The font stack cluster counts use unless the engine names another (the default OSM style serves it). */
export const DEFAULT_TEXT_FONT: readonly string[] = ['Noto Sans Regular']

/** The circle of a marker without an icon. */
export function pointLayerPaint(style: MapPointStyle, color: StyleColor): MapLibreLayerOverride {
  return {
    paint: {
      'circle-color': color(style.color),
      'circle-radius': style.radius,
      'circle-stroke-color': color(style.borderColor),
      'circle-stroke-width': style.borderWidth,
    },
  }
}

/** A `step` expression over the cluster's point count: the first step's value, then each later step from its minCount. */
const byCount = (
  cluster: MapClusterStyle,
  value: (step: MapClusterStyle['steps'][number]) => string | number,
): unknown[] => {
  const [first, ...rest] = cluster.steps
  if (!first) throw new Error('A cluster style needs at least one step')
  return rest.length === 0
    ? [value(first)]
    : ['step', ['get', 'point_count'], value(first), ...rest.flatMap((step) => [step.minCount, value(step)])]
}

const unwrap = (expression: unknown[]): unknown => (expression.length === 1 ? expression[0] : expression)

/** The cluster source's settings and the paint of its bubbles and counts. */
export function clusterLayerPaints(
  cluster: MapClusterStyle,
  color: StyleColor,
  textFont: readonly string[],
): ClusterLayerPaints {
  return {
    radius: cluster.radius,
    maxZoom: cluster.maxZoom,
    circle: {
      paint: {
        'circle-color': unwrap(byCount(cluster, (step) => color(step.color))),
        'circle-radius': unwrap(byCount(cluster, (step) => step.diameter / 2)),
        'circle-stroke-color': color(cluster.borderColor),
        'circle-stroke-width': cluster.borderWidth,
      },
    },
    count: {
      layout: {
        'text-field': ['to-string', ['get', 'point_count_abbreviated']],
        'text-size': cluster.textSize,
        'text-font': [...textFont],
        'text-allow-overlap': true,
      },
      paint: { 'text-color': color(cluster.textColor) },
    },
  }
}

const merged = (built: MapLibreLayerOverride, override: MapLibreLayerOverride | undefined): MapLibreLayerOverride =>
  override ? { paint: { ...built.paint, ...override.paint }, layout: { ...built.layout, ...override.layout } } : built

/** Every marker layer's paint: built from the resolved options, the engine's overrides on top. */
export function markerLayerPaints(
  options: Pick<ResolvedMapViewOptions, 'pointStyle' | 'clustering'>,
  engine: Pick<MapLibreEngineOptions, 'layers' | 'textFont'>,
  color: StyleColor,
): MarkerLayerPaints {
  const overrides = engine.layers
  const point = merged(pointLayerPaint(options.pointStyle, color), overrides?.point)
  if (!options.clustering) return { point, cluster: null }
  const cluster = clusterLayerPaints(options.clustering, color, engine.textFont ?? DEFAULT_TEXT_FONT)
  return {
    point,
    cluster: {
      ...cluster,
      circle: merged(cluster.circle, overrides?.cluster),
      count: merged(cluster.count, overrides?.clusterCount),
    },
  }
}
