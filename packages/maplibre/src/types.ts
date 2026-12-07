import type { ColorValue } from 'nitro-ui-renderer'
import type { MapLineCap } from '@gugell/nitro-ui-maps'
import type { MapPaint, MapStyle, MapStyleFetch, MapStyleInput } from './style.types'

export type * from './style.types'

/** A layer's paint and layout, merged over what the engine builds from the shared options. */
export interface MapLibreLayerOverride {
  readonly paint?: MapPaint
  readonly layout?: MapPaint
}

/**
 * The escape hatch for what the shared options can't say (data-driven colours, halos, fonts):
 * MapLibre paint and layout per marker layer, merged over the built ones.
 */
export interface MapLibreLayerOverrides {
  /** Markers without an icon (circle layer). */
  readonly point?: MapLibreLayerOverride
  /** Cluster bubbles (circle layer). */
  readonly cluster?: MapLibreLayerOverride
  /** Cluster counts (symbol layer). */
  readonly clusterCount?: MapLibreLayerOverride
}

/** How the MapLibre engine is configured: once per `createMapLibreEngine(options)`, for every view it draws. */
export interface MapLibreEngineOptions {
  /** The style a view draws when it passes no `mapStyle`. Defaults to OSM_RASTER_STYLE. */
  readonly defaultStyle?: MapStyleInput
  /** Drawn when a style URL can't be read. Defaults to OSM_RASTER_STYLE. */
  readonly fallbackStyle?: MapStyle
  /** Reads style URLs. Defaults to the global `fetch`. */
  readonly fetchStyle?: MapStyleFetch
  /** A style URL couldn't be read; the map draws `fallbackStyle`. */
  readonly onStyleError?: (error: Error) => void
  readonly layers?: MapLibreLayerOverrides
  /** The glyph font stack the cluster counts use; the style must serve it. Defaults to Noto Sans Regular. */
  readonly textFont?: readonly string[]
}

/** The props only the maplibre engine's views take. */
export interface MapLibreViewProps {
  /** A MapLibre style document or its URL; the engine's `defaultStyle` when absent. */
  readonly mapStyle?: MapStyleInput
}

/** What the marker layers are built from: resolved shared options turned into MapLibre paint. */
export interface MarkerLayerPaints {
  readonly point: MapLibreLayerOverride
  /** Null when clustering is off. */
  readonly cluster: ClusterLayerPaints | null
}

/** The cluster source's settings and its two layers' paint. */
export interface ClusterLayerPaints {
  readonly radius: number
  readonly maxZoom: number
  readonly circle: MapLibreLayerOverride
  readonly count: MapLibreLayerOverride
}

/** The feature properties of a marker point. */
export type MapFeatureProperties = Record<string, string | number | boolean>

/** A GeoJSON point, `[longitude, latitude]`. */
export interface MarkerPoint {
  readonly type: 'Point'
  readonly coordinates: readonly [number, number]
}

/** A GeoJSON point feature for a marker. */
export interface MarkerFeature {
  readonly type: 'Feature'
  readonly id: string
  readonly geometry: MarkerPoint
  readonly properties: MapFeatureProperties
}

export interface MarkerFeatureCollection {
  readonly type: 'FeatureCollection'
  readonly features: readonly MarkerFeature[]
}

/** A layer's filter as the native view takes it: style-spec JSON. */
export interface MapLayerFilterData {
  readonly layerId: string
  readonly filterJSON: string
}

/** One source's new data as the native view takes it. */
export interface MapSourceUpdate {
  readonly sourceId: string
  readonly geoJSON: string
}

/** Turns a colour into one MapLibre's style reads (a CSS colour string). */
export type StyleColor = (color: ColorValue) => string

/** Lines that share a line layer: MapLibre sets a cap and a dash per layer, not per feature. */
export interface LineGroup {
  readonly cap: MapLineCap
  /** In multiples of the line width; null for solid. */
  readonly dash: readonly number[] | null
}
