import type { ColorValue } from 'nitro-ui-renderer'
import type { MapCoordinate } from './geo'

/**
 * How a line is stroked: `solid`, `dashed`, `dotted` (round dots), or your own dash. A dash lists
 * on and off lengths, alternating and starting with on, in multiples of the line's width, so it
 * keeps its look at any width (`{ dash: [4, 2] }` is a dash four widths long, then a gap of two).
 */
export type MapLinePattern = 'solid' | 'dashed' | 'dotted' | MapLineDash

/** A line's own dash: on and off lengths in multiples of its width. */
export interface MapLineDash {
  readonly dash: readonly number[]
}

/** The ends of a line and of each dash. */
export type MapLineCap = 'round' | 'butt' | 'square'

/** Where two segments of a line meet. */
export type MapLineJoin = 'round' | 'miter' | 'bevel'

/** A solid casing drawn under the line, `width` points wider on each side (a route's outline). */
export interface MapLineBorder {
  readonly color: ColorValue
  readonly width: number
}

/**
 * A line through coordinates: a route, a walking path, a flight, a traffic-coloured road. Drawn
 * above the map and below every marker; a later line draws above an earlier one.
 */
export interface MapPolyline {
  /** Unique within the view: what `onPolylinePress` reports. */
  readonly id: string
  /** Two or more points; a line with fewer is not drawn. */
  readonly coordinates: readonly MapCoordinate[]
  /** Defaults to the point colour (`DEFAULT_POLYLINE.color`). */
  readonly color?: ColorValue
  /** In points. Defaults to 4. */
  readonly width?: number
  /** Defaults to `solid`. */
  readonly pattern?: MapLinePattern
  readonly border?: MapLineBorder
  /**
   * A colour per segment (traffic, elevation, speed): `segmentColors[i]` colours the segment from
   * `coordinates[i]` to `coordinates[i + 1]`. A segment without one is drawn in `color`. Colours
   * change sharply at the points; for a fade, add points.
   */
  readonly segmentColors?: readonly ColorValue[]
  /** Follows the great circle between points (a flight) instead of the straight map line. */
  readonly geodesic?: boolean
  /** Defaults to `round` (and is always round for `dotted`). */
  readonly cap?: MapLineCap
  /** Defaults to `round`. */
  readonly join?: MapLineJoin
}

/** What a polyline is drawn with, beyond a plain solid line: what an engine's capabilities list. */
export type MapPolylineFeature = 'pattern' | 'border' | 'segmentColors' | 'geodesic' | 'press'

/** One stretch of a line in one colour: what `segmentColors` splits a line into. */
export interface MapPolylineRun {
  readonly color: ColorValue
  readonly coordinates: readonly MapCoordinate[]
}

/** A polyline with every default applied and its points on the globe: what an engine draws. */
export interface ResolvedMapPolyline {
  readonly id: string
  readonly coordinates: readonly MapCoordinate[]
  readonly color: ColorValue
  readonly width: number
  /** On and off lengths in multiples of the width; null for a solid line. */
  readonly dash: readonly number[] | null
  readonly border: MapLineBorder | null
  /** The line split by colour, in order (one run when it has no `segmentColors`). */
  readonly runs: readonly MapPolylineRun[]
  readonly geodesic: boolean
  readonly cap: MapLineCap
  readonly join: MapLineJoin
  /** The features this line uses, for engines that lack some. */
  readonly features: readonly MapPolylineFeature[]
}

/** What a polyline that says nothing is drawn with. */
export interface MapPolylineDefaults {
  readonly color: ColorValue
  readonly width: number
  readonly cap: MapLineCap
  readonly join: MapLineJoin
}

/** The named patterns' dashes, in multiples of the line width. */
export interface MapPolylineDashes {
  readonly dashed: readonly number[]
  readonly dotted: readonly number[]
}

/** A polyline's look without its id and points: what the line factories take and their presets are. */
export type MapPolylineStyle = Omit<MapPolyline, 'id' | 'coordinates'>

/** The named looks the line factories start from. */
export interface MapPolylinePresets {
  /** A directions route: wide, with a white outline so it reads over roads. */
  readonly route: MapPolylineStyle
  /** A walking path: round dots. */
  readonly walk: MapPolylineStyle
  /** A flight: thin, dashed, along the great circle. */
  readonly flight: MapPolylineStyle
  /** A road coloured by traffic: a route's width and outline. */
  readonly traffic: MapPolylineStyle
}

/** How busy a stretch of road is, for `trafficLine`. */
export type MapTrafficLevel = 'free' | 'slow' | 'heavy' | 'stopped'

/** The colour of each traffic level. */
export type MapTrafficColors = Readonly<Record<MapTrafficLevel, ColorValue>>
