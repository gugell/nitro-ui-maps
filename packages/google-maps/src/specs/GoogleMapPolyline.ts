import type { MapCoordinate } from './MapCoordinate'

/** The ends of a line. */
export type GoogleMapLineCap = 'round' | 'butt' | 'square'

/** Where two segments of a line meet. */
export type GoogleMapLineJoin = 'round' | 'miter' | 'bevel'

/** A stretch of a line in one colour (`0xRRGGBBAA`); consecutive runs share their end point. */
export interface GoogleMapPolylineRun {
  readonly color: number
  readonly coordinates: MapCoordinate[]
}

/** A polyline as the native map draws it: its points, the colour of each stretch, then the stroke. */
export interface GoogleMapPolyline {
  readonly id: string
  readonly coordinates: MapCoordinate[]
  /** The line by colour, in order: one run for a single-coloured line. */
  readonly runs: GoogleMapPolylineRun[]
  /** In points. */
  readonly width: number
  /**
   * On and off lengths in points, as Google strokes them: dashes have flat ends there, so a round
   * or square cap is folded into the lengths. An on length of 0 is a round dot. Empty for a solid line.
   */
  readonly dash: number[]
  /** The casing's colour (`0xRRGGBBAA`) and width per side; no border when the width is 0. */
  readonly borderColor: number
  readonly borderWidth: number
  readonly geodesic: boolean
  readonly cap: GoogleMapLineCap
  readonly join: GoogleMapLineJoin
}
