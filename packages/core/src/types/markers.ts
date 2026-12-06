import type { ColorValue } from 'nitro-ui-renderer'
import type { MapCoordinate } from './geo'

/**
 * A glyph drawn in the middle of a marker icon, per platform: an SF Symbol name on iOS, a drawable
 * resource name of the app on Android (`R.drawable.<name>`). A platform without one draws the
 * shape alone. An engine lists the kinds it draws in its capabilities.
 */
export interface MapGlyph {
  readonly sfSymbol?: string
  readonly androidDrawable?: string
}

/** The kinds of glyph there are. */
export type MapGlyphKind = keyof MapGlyph

/** The shape a marker icon is drawn in. */
export type MapMarkerShape = 'circle' | 'roundedSquare'

/** A marker icon the engine draws natively, named so markers can refer to it. */
export interface MapMarkerIcon {
  readonly name: string
  readonly shape: MapMarkerShape
  /** Width and height in points, the border included. */
  readonly size: number
  readonly fillColor: ColorValue
  /** Defaults to white. */
  readonly borderColor?: ColorValue
  /** Defaults to 2. */
  readonly borderWidth?: number
  readonly glyph?: MapGlyph
  /** Defaults to white. */
  readonly glyphColor?: ColorValue
}

/** A marker icon with every default applied: what an engine draws. */
export interface ResolvedMapMarkerIcon {
  readonly name: string
  readonly shape: MapMarkerShape
  readonly size: number
  readonly fillColor: ColorValue
  readonly borderColor: ColorValue
  readonly borderWidth: number
  readonly glyph: MapGlyph | null
  readonly glyphColor: ColorValue
}

/** Extra data a marker carries (an engine may expose it to its own styling, e.g. a category). */
export type MapMarkerProperties = Readonly<Record<string, string | number | boolean>>

/** A point on the map. `icon` names one of the view's `markerIcons`; without one it's drawn as a point (`pointStyle`). */
export interface MapMarker {
  readonly id: string
  readonly coordinate: MapCoordinate
  readonly icon?: string
  /**
   * The icon it wears while it is the view's `selectedMarkerId` (a larger or highlighted look);
   * `icon` when absent. Keep the selection out of the markers themselves: a marker list that
   * changes on every pick re-sends every marker, while `selectedMarkerId` and this cost nothing.
   */
  readonly selectedIcon?: string
  readonly properties?: MapMarkerProperties
}

/** How a marker without an icon is drawn: a dot with a ring. */
export interface MapPointStyle {
  readonly color: ColorValue
  /** In points, the ring excluded. */
  readonly radius: number
  readonly borderColor: ColorValue
  readonly borderWidth: number
}
