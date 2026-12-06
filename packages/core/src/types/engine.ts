import type { ComponentType } from 'react'
import type { MapGlyphKind } from './markers'
import type { MapLayoutProps, MapViewRefProp, ResolvedMapViewOptions } from './view'

/** What an engine can draw, so an app can adapt and the view can warn about options it ignores. */
export interface MapEngineCapabilities {
  readonly clustering: boolean
  readonly rotation: boolean
  readonly pitch: boolean
  readonly userLocation: boolean
  /** The glyph kinds its marker icons draw. */
  readonly glyphs: readonly MapGlyphKind[]
}

/** No engine-specific props. */
export type NoEngineProps = Record<never, never>

/** What an engine's view receives: resolved options, layout, the ref, and the engine's own props. */
export type MapEngineViewProps<EngineProps extends object = NoEngineProps> = ResolvedMapViewOptions & MapLayoutProps & MapViewRefProp & EngineProps

/**
 * A map engine: a native map behind the shared options. `EngineProps` are the props only this
 * engine understands (a MapLibre style, a Google map id); a view made with `createMapView(engine)`
 * takes them next to the shared ones, typed.
 */
export interface MapEngine<EngineProps extends object = NoEngineProps> {
  /** A short, unique, kebab-case name (`maplibre`, `apple-maps`). */
  readonly id: string
  readonly capabilities: MapEngineCapabilities
  readonly View: ComponentType<MapEngineViewProps<EngineProps>>
}

/** What `defineMapEngine` takes: capabilities not given are off. */
export interface MapEngineDefinition<EngineProps extends object = NoEngineProps> {
  readonly id: string
  readonly capabilities?: Partial<MapEngineCapabilities>
  readonly View: ComponentType<MapEngineViewProps<EngineProps>>
}
