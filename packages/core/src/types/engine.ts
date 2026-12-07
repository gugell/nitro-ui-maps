import type { ReactNode } from 'react'
import type { MapGlyphKind } from './markers'
import type { MapPolygonFeature } from './polygons'
import type { MapPolylineFeature } from './polylines'
import type { MapLayoutProps, MapViewRefProp, ResolvedMapViewOptions } from './view'

/**
 * What an engine can draw. An app reads it before it relies on an option (as a camera app reads
 * `device.hasFlash`); the view also warns once about an option its engine ignores.
 */
export interface MapEngineCapabilities {
  readonly clustering: boolean
  readonly rotation: boolean
  readonly pitch: boolean
  readonly userLocation: boolean
  /** The glyph kinds its marker icons draw. */
  readonly glyphs: readonly MapGlyphKind[]
  /** Draws `polylines` (as plain solid lines at least). */
  readonly polylines: boolean
  /** What its polylines draw beyond a plain solid line. */
  readonly polylineFeatures: readonly MapPolylineFeature[]
  /** Draws `polygons` (filled outer rings with a solid outline at least). */
  readonly polygons: boolean
  /** What its polygons draw beyond that. */
  readonly polygonFeatures: readonly MapPolygonFeature[]
}

/** A capability that is on or off: what `MapEngineFilter.needs` names. */
export type MapEngineFeature = Exclude<keyof MapEngineCapabilities, 'glyphs' | 'polylineFeatures' | 'polygonFeatures'>

/** No engine-specific props. */
export type NoEngineProps = Record<never, never>

/** What an engine's view receives: resolved options, layout, the ref, and the engine's own props. */
export type MapEngineViewProps<EngineProps extends object = NoEngineProps> = ResolvedMapViewOptions &
  MapLayoutProps &
  MapViewRefProp &
  EngineProps

/**
 * A map engine: a native map behind the shared options, as a value. An app creates one with its
 * engine package's factory (`createMapLibreEngine(options)`), keeps it at module scope, and hands it
 * to a view (`<MapView engine={engine} />`). `EngineProps` are the props only this engine
 * understands (a MapLibre style, a Google map id); a view with this engine takes them, typed.
 */
export interface MapEngine<EngineProps extends object = NoEngineProps> {
  /** A short, unique, kebab-case id (`maplibre`, `apple-maps`). */
  readonly id: string
  /** A name for people (`MapLibre Native`). */
  readonly name: string
  readonly capabilities: MapEngineCapabilities
  /**
   * Draws the map. A method, so an engine with its own props is still a `MapEngine` wherever one is
   * held (a list to pick from, a provider): its view only ever gets the props of the view rendering it.
   */
  View(props: MapEngineViewProps<EngineProps>): ReactNode
}

/** An engine's own props. */
export type EnginePropsOf<Engine> = Engine extends MapEngine<infer EngineProps> ? EngineProps : never

/** What `createMapEngine` takes: a name defaults to the id, capabilities not given are off. */
export interface MapEngineDefinition<EngineProps extends object = NoEngineProps> {
  readonly id: string
  readonly name?: string
  readonly capabilities?: Partial<MapEngineCapabilities>
  readonly View: (props: MapEngineViewProps<EngineProps>) => ReactNode
}

/**
 * What a map needs from its engine, for picking one of several (`useMapEngine`). A ranking, not a
 * gate: the engine that has the most of it wins, ties go to the earlier engine, and an engine is
 * returned even when none has everything; check its `capabilities` for what's missing.
 */
export interface MapEngineFilter {
  readonly needs?: readonly MapEngineFeature[]
  readonly glyphs?: readonly MapGlyphKind[]
  readonly polylineFeatures?: readonly MapPolylineFeature[]
  readonly polygonFeatures?: readonly MapPolygonFeature[]
}
