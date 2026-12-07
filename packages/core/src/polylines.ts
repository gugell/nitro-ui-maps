// Polylines in, what an engine draws out: defaults applied, patterns as dash lengths, segment
// colours as runs, invalid points dropped. Pure; a polyline object is resolved once and cached, so a
// list that keeps its objects re-resolves only the lines that are new.
import { DEFAULT_POLYLINE, POLYLINE_DASHES } from './defaults'
import type { MapCoordinate } from './types/geo'
import type {
  MapLinePattern,
  MapPolyline,
  MapPolylineFeature,
  MapPolylineRun,
  ResolvedMapPolyline,
} from './types/polylines'
import type { ColorValue } from 'nitro-ui-renderer'

const NO_POLYLINES: readonly ResolvedMapPolyline[] = []

/** A coordinate on the globe: finite, latitude within ±90 and longitude within ±180. */
export const isCoordinateOnGlobe = ({ latitude, longitude }: MapCoordinate): boolean =>
  Number.isFinite(latitude) && Number.isFinite(longitude) && Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180

/** A pattern's dash, in multiples of the line width: null for solid, and null for a dash with no gap. */
export function patternDash(pattern: MapLinePattern | undefined): readonly number[] | null {
  if (pattern === undefined || pattern === 'solid') return null
  if (pattern === 'dashed' || pattern === 'dotted') return POLYLINE_DASHES[pattern]
  const dash = pattern.dash.filter((length) => Number.isFinite(length) && length >= 0)
  // An odd list repeats to an even one, as SVG and the native maps read it.
  const even = dash.length % 2 === 1 ? [...dash, ...dash] : dash
  return even.some((length, i) => i % 2 === 1 && length > 0) ? even : null
}

/** The line split where its colour changes: consecutive segments of one colour share a run. */
export function polylineRuns(
  coordinates: readonly MapCoordinate[],
  color: ColorValue,
  segmentColors: readonly ColorValue[] | undefined,
): readonly MapPolylineRun[] {
  if (!segmentColors || segmentColors.length === 0) return [{ color, coordinates }]
  const runs: MapPolylineRun[] = []
  let start = 0
  let runColor = segmentColors[0] ?? color
  for (let i = 1; i < coordinates.length - 1; i++) {
    const next = segmentColors[i] ?? color
    if (next === runColor) continue
    runs.push({ color: runColor, coordinates: coordinates.slice(start, i + 1) })
    start = i
    runColor = next
  }
  runs.push({ color: runColor, coordinates: coordinates.slice(start) })
  return runs
}

const featuresOf = (polyline: MapPolyline, dash: readonly number[] | null): readonly MapPolylineFeature[] => {
  const features: MapPolylineFeature[] = []
  if (dash) features.push('pattern')
  if (polyline.border) features.push('border')
  if (polyline.segmentColors && polyline.segmentColors.length > 0) features.push('segmentColors')
  if (polyline.geodesic) features.push('geodesic')
  return features
}

const cache = new WeakMap<MapPolyline, ResolvedMapPolyline | null>()

/** A polyline with its defaults; null when fewer than two of its points are on the globe. */
export function resolvePolyline(polyline: MapPolyline): ResolvedMapPolyline | null {
  const cached = cache.get(polyline)
  if (cached !== undefined) return cached
  const coordinates = polyline.coordinates.every(isCoordinateOnGlobe)
    ? polyline.coordinates
    : polyline.coordinates.filter(isCoordinateOnGlobe)
  let resolved: ResolvedMapPolyline | null = null
  if (coordinates.length >= 2) {
    const color = polyline.color ?? DEFAULT_POLYLINE.color
    const dash = patternDash(polyline.pattern)
    // Segment colours follow the points as given: with points dropped they no longer line up.
    const segmentColors = coordinates === polyline.coordinates ? polyline.segmentColors : undefined
    resolved = {
      id: polyline.id,
      coordinates,
      color,
      width: polyline.width !== undefined && polyline.width > 0 ? polyline.width : DEFAULT_POLYLINE.width,
      dash,
      border: polyline.border && polyline.border.width > 0 ? polyline.border : null,
      runs: polylineRuns(coordinates, color, segmentColors),
      geodesic: polyline.geodesic === true,
      cap: polyline.pattern === 'dotted' ? 'round' : (polyline.cap ?? DEFAULT_POLYLINE.cap),
      join: polyline.join ?? DEFAULT_POLYLINE.join,
      features: featuresOf(polyline, dash),
    }
  }
  cache.set(polyline, resolved)
  return resolved
}

/** The polylines an engine can draw, in order; the first of an id wins. */
export function resolvePolylines(polylines: readonly MapPolyline[] | undefined): readonly ResolvedMapPolyline[] {
  if (!polylines || polylines.length === 0) return NO_POLYLINES
  const ids = new Set<string>()
  const resolved: ResolvedMapPolyline[] = []
  for (const polyline of polylines) {
    if (ids.has(polyline.id)) continue
    const line = resolvePolyline(polyline)
    if (!line) continue
    ids.add(polyline.id)
    resolved.push(line)
  }
  return resolved
}

const toRadians = (degrees: number) => (degrees * Math.PI) / 180
const toDegrees = (radians: number) => (radians * 180) / Math.PI

/**
 * The great circle through these points, as points no more than `maxStepDegrees` of arc apart: for
 * an engine that draws straight map lines only. Longitudes stay continuous across the antimeridian
 * (they may pass ±180), so the line takes the short way round.
 */
export function greatCirclePath(coordinates: readonly MapCoordinate[], maxStepDegrees = 1): MapCoordinate[] {
  const path: MapCoordinate[] = []
  for (let i = 0; i < coordinates.length - 1; i++) {
    const from = coordinates[i] as MapCoordinate
    const to = coordinates[i + 1] as MapCoordinate
    const [φ1, λ1, φ2, λ2] = [
      toRadians(from.latitude),
      toRadians(from.longitude),
      toRadians(to.latitude),
      toRadians(to.longitude),
    ]
    const arc =
      2 *
      Math.asin(Math.sqrt(Math.sin((φ2 - φ1) / 2) ** 2 + Math.cos(φ1) * Math.cos(φ2) * Math.sin((λ2 - λ1) / 2) ** 2))
    const steps = Math.max(1, Math.ceil(toDegrees(arc) / maxStepDegrees))
    let previousLongitude = path.length > 0 ? (path[path.length - 1] as MapCoordinate).longitude : from.longitude
    for (let step = i === 0 ? 0 : 1; step <= steps; step++) {
      // The given points stay exact; only the ones between are computed.
      const point = step === 0 ? from : step === steps ? to : interpolate(φ1, λ1, φ2, λ2, arc, step / steps)
      // Unwrap: never jump more than half the world from the point before.
      let longitude = point.longitude
      while (longitude - previousLongitude > 180) longitude -= 360
      while (longitude - previousLongitude < -180) longitude += 360
      previousLongitude = longitude
      path.push({ latitude: point.latitude, longitude })
    }
  }
  return path
}

function interpolate(φ1: number, λ1: number, φ2: number, λ2: number, arc: number, fraction: number): MapCoordinate {
  const a = Math.sin((1 - fraction) * arc) / Math.sin(arc)
  const b = Math.sin(fraction * arc) / Math.sin(arc)
  const x = a * Math.cos(φ1) * Math.cos(λ1) + b * Math.cos(φ2) * Math.cos(λ2)
  const y = a * Math.cos(φ1) * Math.sin(λ1) + b * Math.cos(φ2) * Math.sin(λ2)
  const z = a * Math.sin(φ1) + b * Math.sin(φ2)
  return { latitude: toDegrees(Math.atan2(z, Math.hypot(x, y))), longitude: toDegrees(Math.atan2(y, x)) }
}
