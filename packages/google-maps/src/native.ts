// The resolved shared options as the native view's structs. Pure; markers, polylines and polygons
// are converted once per object, so a list that keeps its objects only converts what is new.
import { processColor } from 'nitro-ui-renderer'
import type {
  MapClusterStyle,
  MapLineCap,
  MapMarker,
  MapPointStyle,
  ResolvedMapMarkerIcon,
  ResolvedMapPolygon,
  ResolvedMapPolyline,
} from '@gugell/nitro-ui-maps'
import type { GoogleMapClusterStyle } from './specs/GoogleMapClusterStyle'
import type { GoogleMapMarker } from './specs/GoogleMapMarker'
import type { GoogleMapPolygon } from './specs/GoogleMapPolygon'
import type { GoogleMapPolyline } from './specs/GoogleMapPolyline'
import type { MapCoordinate } from './specs/MapCoordinate'
import type { MapMarkerImage } from './specs/MapMarkerImage'
import type { GoogleMapStyle } from './types'

/** The name of the image markers without an icon wear. */
export const POINT_IMAGE = 'nitro-maps-point'

/** Polygon outlines are stroked with round ends, as a line's default: a dotted outline shows dots. */
const OUTLINE_CAP: MapLineCap = 'round'

const markerCache = new WeakMap<MapMarker, GoogleMapMarker>()

/** A marker as the native struct. */
export function nativeMarker(marker: MapMarker): GoogleMapMarker {
  const cached = markerCache.get(marker)
  if (cached) return cached
  const native: GoogleMapMarker = {
    id: marker.id,
    latitude: marker.coordinate.latitude,
    longitude: marker.coordinate.longitude,
    icon: marker.icon,
    selectedIcon: marker.selectedIcon,
  }
  markerCache.set(marker, native)
  return native
}

/** A resolved marker icon as the native image, with both platforms' glyphs. */
export const nativeImage = (icon: ResolvedMapMarkerIcon): MapMarkerImage => ({
  name: icon.name,
  shape: icon.shape,
  size: icon.size,
  fillColor: processColor(icon.fillColor),
  borderColor: processColor(icon.borderColor),
  borderWidth: icon.borderWidth,
  sfSymbol: icon.glyph?.sfSymbol,
  androidDrawable: icon.glyph?.androidDrawable,
  glyphColor: processColor(icon.glyphColor),
})

/** The point style as the image markers without an icon wear: a dot with its ring. */
export const pointImage = (style: MapPointStyle): MapMarkerImage => ({
  name: POINT_IMAGE,
  shape: 'circle',
  size: (style.radius + style.borderWidth) * 2,
  fillColor: processColor(style.color),
  borderColor: processColor(style.borderColor),
  borderWidth: style.borderWidth,
  sfSymbol: undefined,
  androidDrawable: undefined,
  glyphColor: 0,
})

/** The cluster style as the native struct; the native side converts `maxZoom` to Google's scale. */
export const nativeClusterStyle = (style: MapClusterStyle): GoogleMapClusterStyle => ({
  radius: style.radius,
  maxZoom: style.maxZoom,
  steps: style.steps.map((step) => ({
    minCount: step.minCount,
    diameter: step.diameter,
    color: processColor(step.color),
  })),
  borderColor: processColor(style.borderColor),
  borderWidth: style.borderWidth,
  textColor: processColor(style.textColor),
  textSize: style.textSize,
})

/**
 * A dash in line widths as Google strokes it, in points. Google's dashes have flat ends whatever
 * the line's cap, while the shared dash counts a round or square cap as half a width on each end of
 * every dash: those caps are folded into the lengths (each dash a width longer, each gap a width
 * shorter). An on length of 0 stays 0: Google draws it as a round dot one width across.
 */
export function googleDash(dash: readonly number[] | null, width: number, cap: MapLineCap): number[] {
  if (!dash || dash.length === 0) return []
  const capped = cap !== 'butt'
  return dash.map((length, index) => {
    const points = length * width
    if (!capped) return points
    if (index % 2 === 0) return points === 0 ? 0 : points + width
    return Math.max(points - width, 0)
  })
}

/** A `0xRRGGBBAA` colour with its alpha scaled by `opacity` (0 to 1). */
export function withOpacity(rgba: number, opacity: number): number {
  const alpha = rgba % 256
  return rgba - alpha + Math.round(alpha * opacity)
}

const copyPoints = (points: readonly MapCoordinate[]): MapCoordinate[] => [...points]

const polylineCache = new WeakMap<ResolvedMapPolyline, GoogleMapPolyline>()

/** A resolved polyline as the native struct: the dash in Google's points, colours as numbers. */
export function nativePolyline(line: ResolvedMapPolyline): GoogleMapPolyline {
  const cached = polylineCache.get(line)
  if (cached) return cached
  const native: GoogleMapPolyline = {
    id: line.id,
    coordinates: copyPoints(line.coordinates),
    runs: line.runs.map((run) => ({ color: processColor(run.color), coordinates: copyPoints(run.coordinates) })),
    width: line.width,
    dash: googleDash(line.dash, line.width, line.cap),
    borderColor: line.border ? processColor(line.border.color) : 0,
    borderWidth: line.border?.width ?? 0,
    geodesic: line.geodesic,
    cap: line.cap,
    join: line.join,
  }
  polylineCache.set(line, native)
  return native
}

const polygonCache = new WeakMap<ResolvedMapPolygon, GoogleMapPolygon>()

/** A resolved polygon as the native struct: the fill opacity in the fill colour, the outline dash in points. */
export function nativePolygon(shape: ResolvedMapPolygon): GoogleMapPolygon {
  const cached = polygonCache.get(shape)
  if (cached) return cached
  const [outer = [], ...holes] = shape.rings
  const native: GoogleMapPolygon = {
    id: shape.id,
    outer: { coordinates: copyPoints(outer) },
    holes: holes.map((ring) => ({ coordinates: copyPoints(ring) })),
    fillColor: withOpacity(processColor(shape.fillColor), shape.fillOpacity),
    strokeColor: processColor(shape.strokeColor),
    strokeWidth: shape.strokeWidth,
    strokeDash: googleDash(shape.strokeDash, shape.strokeWidth, OUTLINE_CAP),
  }
  polygonCache.set(shape, native)
  return native
}

/** A map style as the JSON text the native map parses; undefined for Google's default look. */
export function mapStyleJSON(style: GoogleMapStyle | undefined): string | undefined {
  if (style === undefined) return undefined
  return typeof style === 'string' ? style : JSON.stringify(style)
}
