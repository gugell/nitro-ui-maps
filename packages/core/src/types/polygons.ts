import type { ColorValue } from 'nitro-ui-renderer'
import type { MapCoordinate } from './geo'
import type { MapLinePattern } from './polylines'

/**
 * A filled area: a delivery zone, a park, a search radius, a district. Drawn above the map and
 * below every line and marker; a later shape draws above an earlier one.
 */
export interface MapPolygon {
  /** Unique within the view: what `onPolygonPress` reports. */
  readonly id: string
  /** The outer ring: three or more points, closed for you (the first point need not be repeated). */
  readonly coordinates: readonly MapCoordinate[]
  /** Rings cut out of the area (a lake in a park): three or more points each. */
  readonly holes?: readonly (readonly MapCoordinate[])[]
  /** Defaults to the point colour (`DEFAULT_POLYGON.fillColor`). */
  readonly fillColor?: ColorValue
  /** 0 to 1, applied to the fill only. Defaults to 0.25, so the map shows through. */
  readonly fillOpacity?: number
  /** The outline's colour. Defaults to `fillColor`. */
  readonly strokeColor?: ColorValue
  /** The outline's width in points; 0 for none. Defaults to 2. */
  readonly strokeWidth?: number
  /** The outline's pattern, as a line's. Defaults to `solid`. */
  readonly strokePattern?: MapLinePattern
}

/** What a polygon is drawn with, beyond a filled outer ring and a solid outline. */
export type MapPolygonFeature = 'holes' | 'strokePattern' | 'press'

/** A polygon with every default applied: what an engine draws. */
export interface ResolvedMapPolygon {
  readonly id: string
  /** The outer ring, then its holes; each closed (its last point repeats its first). */
  readonly rings: readonly (readonly MapCoordinate[])[]
  readonly fillColor: ColorValue
  readonly fillOpacity: number
  readonly strokeColor: ColorValue
  /** 0 for no outline. */
  readonly strokeWidth: number
  /** On and off lengths in multiples of the stroke width; null for a solid outline. */
  readonly strokeDash: readonly number[] | null
  /** The features this polygon uses, for engines that lack some. */
  readonly features: readonly MapPolygonFeature[]
}

/** What a polygon that says nothing is drawn with. */
export interface MapPolygonDefaults {
  readonly fillColor: ColorValue
  readonly fillOpacity: number
  readonly strokeWidth: number
}

/** A polygon's look (and holes) without its id and outer ring: what the shape factories take. */
export type MapPolygonStyle = Omit<MapPolygon, 'id' | 'coordinates'>
