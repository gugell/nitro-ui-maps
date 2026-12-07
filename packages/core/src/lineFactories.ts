// Named lines and outlines: each returns a plain MapPolyline, so every engine draws it like any
// other line. A style you pass is spread over the preset, so any field can be changed or added.
import { DEFAULT_POLYLINE, POLYLINE_PRESETS, TRAFFIC_COLORS } from './defaults'
import type { MapCoordinate, MapRegion } from './types/geo'
import type { MapPolyline, MapPolylineStyle, MapTrafficColors, MapTrafficLevel } from './types/polylines'

/** The earth's mean radius in metres, as the circle outline measures it. */
const EARTH_RADIUS_METERS = 6_371_008.8

/** Segments in a circle outline: smooth at any zoom a circle fits the screen. */
export const CIRCLE_SEGMENTS = 64

const line = (
  id: string,
  coordinates: readonly MapCoordinate[],
  preset: MapPolylineStyle | undefined,
  style: MapPolylineStyle | undefined,
): MapPolyline => ({ ...preset, ...style, id, coordinates })

/** A directions route: 6 points wide with a white outline. */
export const routeLine = (id: string, coordinates: readonly MapCoordinate[], style?: MapPolylineStyle): MapPolyline =>
  line(id, coordinates, POLYLINE_PRESETS.route, style)

/** A walking path, in round dots. */
export const walkingLine = (id: string, coordinates: readonly MapCoordinate[], style?: MapPolylineStyle): MapPolyline =>
  line(id, coordinates, POLYLINE_PRESETS.walk, style)

/** Any line, dashed. */
export const dashedLine = (id: string, coordinates: readonly MapCoordinate[], style?: MapPolylineStyle): MapPolyline =>
  line(id, coordinates, { pattern: 'dashed' }, style)

/** Any line, in round dots. */
export const dottedLine = (id: string, coordinates: readonly MapCoordinate[], style?: MapPolylineStyle): MapPolyline =>
  line(id, coordinates, { pattern: 'dotted' }, style)

/** A flight between two places: thin, dashed and along the great circle. */
export const flightLine = (id: string, from: MapCoordinate, to: MapCoordinate, style?: MapPolylineStyle): MapPolyline =>
  line(id, [from, to], POLYLINE_PRESETS.flight, style)

/**
 * A road coloured by traffic: `levels[i]` is the stretch from `coordinates[i]` to
 * `coordinates[i + 1]`. A stretch with no level (null, or past the end) is drawn in the line's
 * colour. `colors` replaces `TRAFFIC_COLORS`.
 */
export function trafficLine(
  id: string,
  coordinates: readonly MapCoordinate[],
  levels: readonly (MapTrafficLevel | null)[],
  style?: MapPolylineStyle,
  colors: MapTrafficColors = TRAFFIC_COLORS,
): MapPolyline {
  const base = line(id, coordinates, POLYLINE_PRESETS.traffic, style)
  const unknown = base.color ?? DEFAULT_POLYLINE.color
  return { ...base, segmentColors: levels.map((level) => (level === null ? unknown : colors[level])) }
}

/** A closed outline through these points: the first point is repeated at the end when it isn't already. */
export function polygonLine(id: string, ring: readonly MapCoordinate[], style?: MapPolylineStyle): MapPolyline {
  const first = ring[0]
  const last = ring[ring.length - 1]
  const closed =
    first && last && ring.length > 2 && (first.latitude !== last.latitude || first.longitude !== last.longitude)
      ? [...ring, first]
      : ring
  return line(id, closed, undefined, style)
}

/** The outline of a region: the rectangle its centre and spans describe. */
export const regionLine = (id: string, region: MapRegion, style?: MapPolylineStyle): MapPolyline =>
  polygonLine(id, regionCorners(region), style)

/** A region's corners, clockwise from the north-west: the rectangle its centre and spans describe. */
export function regionCorners(region: MapRegion): MapCoordinate[] {
  const north = region.latitude + region.latitudeDelta / 2
  const south = region.latitude - region.latitudeDelta / 2
  const east = region.longitude + region.longitudeDelta / 2
  const west = region.longitude - region.longitudeDelta / 2
  return [
    { latitude: north, longitude: west },
    { latitude: north, longitude: east },
    { latitude: south, longitude: east },
    { latitude: south, longitude: west },
  ]
}

/** The points `radiusMeters` from `center` on the globe, `segments` of them, closed: what `circleLine` draws. */
export function circlePath(center: MapCoordinate, radiusMeters: number, segments = CIRCLE_SEGMENTS): MapCoordinate[] {
  const count = Math.max(3, Math.round(segments))
  const angular = radiusMeters / EARTH_RADIUS_METERS
  const φ1 = (center.latitude * Math.PI) / 180
  const λ1 = (center.longitude * Math.PI) / 180
  const points: MapCoordinate[] = []
  for (let i = 0; i < count; i++) {
    const bearing = (2 * Math.PI * i) / count
    const φ2 = Math.asin(Math.sin(φ1) * Math.cos(angular) + Math.cos(φ1) * Math.sin(angular) * Math.cos(bearing))
    const λ2 =
      λ1 +
      Math.atan2(Math.sin(bearing) * Math.sin(angular) * Math.cos(φ1), Math.cos(angular) - Math.sin(φ1) * Math.sin(φ2))
    points.push({ latitude: (φ2 * 180) / Math.PI, longitude: (λ2 * 180) / Math.PI })
  }
  points.push(points[0] as MapCoordinate)
  return points
}

/** A circle's outline: every point `radiusMeters` from `center` (a search radius, a delivery zone). */
export const circleLine = (
  id: string,
  center: MapCoordinate,
  radiusMeters: number,
  style?: MapPolylineStyle,
): MapPolyline => line(id, circlePath(center, radiusMeters), undefined, style)
