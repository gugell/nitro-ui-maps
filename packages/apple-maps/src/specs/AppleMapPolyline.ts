import type { MapCoordinate } from './MapCoordinate'

/** The ends of a line and of each dash. */
export type AppleMapLineCap = 'round' | 'butt' | 'square'

/** Where two segments of a line meet. */
export type AppleMapLineJoin = 'round' | 'miter' | 'bevel'

/** A stretch of a line in one colour (`0xRRGGBBAA`). */
export interface AppleMapPolylineRun {
  readonly color: number
  readonly coordinates: MapCoordinate[]
}

/** A polyline as the native map draws it: its runs, then the stroke they share. */
export interface AppleMapPolyline {
  readonly id: string
  /** The whole line, for its border and for hit tests. */
  readonly coordinates: MapCoordinate[]
  readonly runs: AppleMapPolylineRun[]
  /** In points. */
  readonly width: number
  /** On and off lengths in points; empty for a solid line. */
  readonly dash: number[]
  /** The casing's colour (`0xRRGGBBAA`) and width per side; no border when the width is 0. */
  readonly borderColor: number
  readonly borderWidth: number
  readonly geodesic: boolean
  readonly cap: AppleMapLineCap
  readonly join: AppleMapLineJoin
}
