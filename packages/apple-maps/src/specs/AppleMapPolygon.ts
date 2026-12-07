import type { MapCoordinate } from './MapCoordinate'

/** One ring of a polygon, closed. */
export interface AppleMapRing {
  readonly coordinates: MapCoordinate[]
}

/** A polygon as the native map draws it. */
export interface AppleMapPolygon {
  readonly id: string
  readonly outer: AppleMapRing
  readonly holes: AppleMapRing[]
  /** `0xRRGGBBAA`, drawn at `fillOpacity` (0 to 1). */
  readonly fillColor: number
  readonly fillOpacity: number
  /** `0xRRGGBBAA`; no outline when the width is 0. */
  readonly strokeColor: number
  readonly strokeWidth: number
  /** On and off lengths in points; empty for a solid outline. */
  readonly strokeDash: number[]
}
