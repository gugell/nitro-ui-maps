// The resolved shared options as the native view's structs. Pure; markers and polylines are
// converted once per object, so a list that keeps its objects only converts what is new.
import { processColor } from 'nitro-ui-renderer'
import type {
  MapClusterStyle,
  MapMarker,
  MapPointStyle,
  ResolvedMapMarkerIcon,
  ResolvedMapPolygon,
  ResolvedMapPolyline,
} from '@gugell/nitro-ui-maps'
import type { AppleMapClusterStyle } from './specs/AppleMapClusterStyle'
import type { AppleMapMarker } from './specs/AppleMapMarker'
import type { AppleMapPolygon } from './specs/AppleMapPolygon'
import type { AppleMapPolyline } from './specs/AppleMapPolyline'
import type { MapMarkerImage } from './specs/MapMarkerImage'

/** The name of the image markers without an icon wear. */
export const POINT_IMAGE = 'nitro-maps-point'

const markerCache = new WeakMap<MapMarker, AppleMapMarker>()

/** A marker as the native struct. */
export function nativeMarker(marker: MapMarker): AppleMapMarker {
  const cached = markerCache.get(marker)
  if (cached) return cached
  const native: AppleMapMarker = {
    id: marker.id,
    latitude: marker.coordinate.latitude,
    longitude: marker.coordinate.longitude,
    icon: marker.icon,
    selectedIcon: marker.selectedIcon,
  }
  markerCache.set(marker, native)
  return native
}

/** A resolved marker icon as the native image (the SF Symbol is iOS's glyph). */
export const nativeImage = (icon: ResolvedMapMarkerIcon): MapMarkerImage => ({
  name: icon.name,
  shape: icon.shape,
  size: icon.size,
  fillColor: processColor(icon.fillColor),
  borderColor: processColor(icon.borderColor),
  borderWidth: icon.borderWidth,
  sfSymbol: icon.glyph?.sfSymbol,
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
  glyphColor: 0,
})

/** The cluster style as the native struct: the engine clusters by radius up to maxZoom, as MapLibre does. */
export const nativeClusterStyle = (style: MapClusterStyle): AppleMapClusterStyle => ({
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

const polylineCache = new WeakMap<ResolvedMapPolyline, AppleMapPolyline>()

/** A resolved polyline as the native struct: the dash in points, colours as numbers. */
export function nativePolyline(line: ResolvedMapPolyline): AppleMapPolyline {
  const cached = polylineCache.get(line)
  if (cached) return cached
  const native: AppleMapPolyline = {
    id: line.id,
    coordinates: [...line.coordinates],
    runs: line.runs.map((run) => ({ color: processColor(run.color), coordinates: [...run.coordinates] })),
    width: line.width,
    dash: line.dash ? line.dash.map((length) => length * line.width) : [],
    borderColor: line.border ? processColor(line.border.color) : 0,
    borderWidth: line.border?.width ?? 0,
    geodesic: line.geodesic,
    cap: line.cap,
    join: line.join,
  }
  polylineCache.set(line, native)
  return native
}

const polygonCache = new WeakMap<ResolvedMapPolygon, AppleMapPolygon>()

/** A resolved polygon as the native struct: rings split into outer and holes, the dash in points. */
export function nativePolygon(shape: ResolvedMapPolygon): AppleMapPolygon {
  const cached = polygonCache.get(shape)
  if (cached) return cached
  const [outer = [], ...holes] = shape.rings
  const native: AppleMapPolygon = {
    id: shape.id,
    outer: { coordinates: [...outer] },
    holes: holes.map((ring) => ({ coordinates: [...ring] })),
    fillColor: processColor(shape.fillColor),
    fillOpacity: shape.fillOpacity,
    strokeColor: processColor(shape.strokeColor),
    strokeWidth: shape.strokeWidth,
    strokeDash: shape.strokeDash ? shape.strokeDash.map((length) => length * shape.strokeWidth) : [],
  }
  polygonCache.set(shape, native)
  return native
}
