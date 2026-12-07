import type { MapCoordinate } from './MapCoordinate'

/** One closed ring of a polygon. */
export interface GoogleMapPolygonRing {
  readonly coordinates: MapCoordinate[]
}

/** A polygon as the native map draws it: its outer ring, the holes cut out of it, fill and outline. */
export interface GoogleMapPolygon {
  readonly id: string
  readonly outer: GoogleMapPolygonRing
  readonly holes: GoogleMapPolygonRing[]
  /** `0xRRGGBBAA`, the fill opacity already applied. */
  readonly fillColor: number
  readonly strokeColor: number
  /** In points; 0 for no outline. */
  readonly strokeWidth: number
  /** On and off lengths in points, as a polyline's `dash`; empty for a solid outline. */
  readonly strokeDash: number[]
}
