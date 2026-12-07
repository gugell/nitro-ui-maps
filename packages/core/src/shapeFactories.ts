// Filled shapes: each returns a plain MapPolygon, so every engine with `polygons` draws it.
import { circlePath, regionCorners } from './lineFactories'
import type { MapCoordinate, MapRegion } from './types/geo'
import type { MapPolygon, MapPolygonStyle } from './types/polygons'

/** An area inside these points (closed for you); `style.holes` cuts rings out of it. */
export const polygonShape = (
  id: string,
  coordinates: readonly MapCoordinate[],
  style?: MapPolygonStyle,
): MapPolygon => ({
  ...style,
  id,
  coordinates,
})

/** Everything within `radiusMeters` of `center` (a search radius, a delivery zone). */
export const circleShape = (
  id: string,
  center: MapCoordinate,
  radiusMeters: number,
  style?: MapPolygonStyle,
): MapPolygon => polygonShape(id, circlePath(center, radiusMeters), style)

/** The rectangle a region's centre and spans describe. */
export const regionShape = (id: string, region: MapRegion, style?: MapPolygonStyle): MapPolygon =>
  polygonShape(id, regionCorners(region), style)
