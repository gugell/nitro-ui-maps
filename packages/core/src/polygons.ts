// Polygons in, what an engine draws out: defaults applied, rings closed, invalid points and rings
// dropped. Pure; a polygon object is resolved once and cached, like a polyline.
import { DEFAULT_POLYGON } from './defaults'
import { isCoordinateOnGlobe, patternDash } from './polylines'
import type { MapCoordinate } from './types/geo'
import type { MapPolygon, MapPolygonFeature, ResolvedMapPolygon } from './types/polygons'

const NO_POLYGONS: readonly ResolvedMapPolygon[] = []

const samePoint = (a: MapCoordinate, b: MapCoordinate) => a.latitude === b.latitude && a.longitude === b.longitude

/**
 * A ring an engine can draw: the points on the globe, closed. Null with fewer than three distinct
 * points.
 */
export function closedRing(points: readonly MapCoordinate[]): readonly MapCoordinate[] | null {
  const valid = points.every(isCoordinateOnGlobe) ? points : points.filter(isCoordinateOnGlobe)
  const first = valid[0]
  const last = valid[valid.length - 1]
  if (!first || !last) return null
  const open = samePoint(first, last) ? valid.slice(0, -1) : valid
  if (open.length < 3) return null
  return valid === open ? [...open, first] : valid
}

const cache = new WeakMap<MapPolygon, ResolvedMapPolygon | null>()

/** A polygon with its defaults; null when its outer ring has fewer than three points on the globe. */
export function resolvePolygon(polygon: MapPolygon): ResolvedMapPolygon | null {
  const cached = cache.get(polygon)
  if (cached !== undefined) return cached
  const outer = closedRing(polygon.coordinates)
  let resolved: ResolvedMapPolygon | null = null
  if (outer) {
    const holes = (polygon.holes ?? []).map(closedRing).filter((ring) => ring !== null)
    const fillColor = polygon.fillColor ?? DEFAULT_POLYGON.fillColor
    const strokeWidth =
      polygon.strokeWidth !== undefined && polygon.strokeWidth >= 0 ? polygon.strokeWidth : DEFAULT_POLYGON.strokeWidth
    const strokeDash = strokeWidth > 0 ? patternDash(polygon.strokePattern) : null
    const opacity = polygon.fillOpacity
    const features: MapPolygonFeature[] = []
    if (holes.length > 0) features.push('holes')
    if (strokeDash) features.push('strokePattern')
    resolved = {
      id: polygon.id,
      rings: [outer, ...holes],
      fillColor,
      fillOpacity:
        opacity !== undefined && Number.isFinite(opacity)
          ? Math.min(1, Math.max(0, opacity))
          : DEFAULT_POLYGON.fillOpacity,
      strokeColor: polygon.strokeColor ?? fillColor,
      strokeWidth,
      strokeDash,
      features,
    }
  }
  cache.set(polygon, resolved)
  return resolved
}

/** The polygons an engine can draw, in order; the first of an id wins. */
export function resolvePolygons(polygons: readonly MapPolygon[] | undefined): readonly ResolvedMapPolygon[] {
  if (!polygons || polygons.length === 0) return NO_POLYGONS
  const ids = new Set<string>()
  const resolved: ResolvedMapPolygon[] = []
  for (const polygon of polygons) {
    if (ids.has(polygon.id)) continue
    const shape = resolvePolygon(polygon)
    if (!shape) continue
    ids.add(polygon.id)
    resolved.push(shape)
  }
  return resolved
}
