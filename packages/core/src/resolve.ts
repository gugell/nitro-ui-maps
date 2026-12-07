// Options in, resolved options out: the defaults applied, invalid markers dropped, duplicate icons
// merged. Pure; each piece is exported so the view can memoize it on its own input.
import {
  DEFAULT_CLUSTER_STYLE,
  DEFAULT_GESTURES,
  DEFAULT_ICON_BORDER_WIDTH,
  DEFAULT_POINT_STYLE,
  DEFAULT_USER_LOCATION,
  NO_INSETS,
  WHITE,
} from './defaults'
import { resolvePolygons } from './polygons'
import { isCoordinateOnGlobe, resolvePolylines } from './polylines'
import type { MapClusterStep, MapClusterStyle } from './types/clustering'
import type { MapMarker, MapMarkerIcon, MapPointStyle, ResolvedMapMarkerIcon } from './types/markers'
import type { MapGestures, MapUserLocation, MapViewOptions, ResolvedMapViewOptions } from './types/view'

const NO_MARKERS: readonly MapMarker[] = []
const NO_ICONS: readonly ResolvedMapMarkerIcon[] = []

export function resolvePointStyle(input: Partial<MapPointStyle> | undefined): MapPointStyle {
  return input ? { ...DEFAULT_POINT_STYLE, ...input } : DEFAULT_POINT_STYLE
}

const byMinCount = (a: MapClusterStep, b: MapClusterStep) => a.minCount - b.minCount

/** Off for undefined or false; the defaults for true; otherwise the defaults with the given values, steps smallest first. */
export function resolveClustering(input: boolean | Partial<MapClusterStyle> | undefined): MapClusterStyle | null {
  if (input === undefined || input === false) return null
  if (input === true) return DEFAULT_CLUSTER_STYLE
  // A sorted copy; not toSorted, which older Hermes builds lack.
  // oxlint-disable-next-line unicorn/no-array-sort
  const steps = input.steps && input.steps.length > 0 ? [...input.steps].sort(byMinCount) : DEFAULT_CLUSTER_STYLE.steps
  return { ...DEFAULT_CLUSTER_STYLE, ...input, steps }
}

export function resolveGestures(input: Partial<MapGestures> | undefined): MapGestures {
  return input ? { ...DEFAULT_GESTURES, ...input } : DEFAULT_GESTURES
}

/** Hidden for undefined or false; shown in the engine's colour for true; otherwise shown unless `visible: false`. */
export function resolveUserLocation(input: boolean | Partial<MapUserLocation> | undefined): MapUserLocation {
  if (input === undefined || input === false) return DEFAULT_USER_LOCATION
  if (input === true) return { ...DEFAULT_USER_LOCATION, visible: true }
  return { ...DEFAULT_USER_LOCATION, visible: true, ...input }
}

export function resolveMarkerIcon(icon: MapMarkerIcon): ResolvedMapMarkerIcon {
  return {
    name: icon.name,
    shape: icon.shape,
    size: icon.size,
    fillColor: icon.fillColor,
    borderColor: icon.borderColor ?? WHITE,
    borderWidth: icon.borderWidth ?? DEFAULT_ICON_BORDER_WIDTH,
    glyph: icon.glyph ?? null,
    glyphColor: icon.glyphColor ?? WHITE,
  }
}

/** Each icon once: the first of a name wins. */
export function resolveMarkerIcons(icons: readonly MapMarkerIcon[] | undefined): readonly ResolvedMapMarkerIcon[] {
  if (!icons || icons.length === 0) return NO_ICONS
  const byName = new Map<string, ResolvedMapMarkerIcon>()
  for (const icon of icons) if (!byName.has(icon.name)) byName.set(icon.name, resolveMarkerIcon(icon))
  return [...byName.values()]
}

/** A marker on the globe: finite, latitude within ±90 and longitude within ±180. */
export const isOnGlobe = (marker: MapMarker): boolean => isCoordinateOnGlobe(marker.coordinate)

/** The markers an engine can draw: those on the globe. */
export function validMarkers(markers: readonly MapMarker[] | undefined): readonly MapMarker[] {
  if (!markers || markers.length === 0) return NO_MARKERS
  return markers.every(isOnGlobe) ? markers : markers.filter(isOnGlobe)
}

export function resolveMapViewOptions(options: MapViewOptions): ResolvedMapViewOptions {
  return {
    camera: options.camera ?? null,
    markers: validMarkers(options.markers),
    selectedMarkerId: options.selectedMarkerId ?? null,
    polylines: resolvePolylines(options.polylines),
    polygons: resolvePolygons(options.polygons),
    markerIcons: resolveMarkerIcons(options.markerIcons),
    pointStyle: resolvePointStyle(options.pointStyle),
    clustering: resolveClustering(options.clustering),
    gestures: resolveGestures(options.gestures),
    userLocation: resolveUserLocation(options.userLocation),
    insets: options.insets ?? NO_INSETS,
    attribution: options.attribution !== false,
    onCameraChange: options.onCameraChange,
    onMarkerPress: options.onMarkerPress,
    onMapPress: options.onMapPress,
    onPolylinePress: options.onPolylinePress,
    onPolygonPress: options.onPolygonPress,
  }
}
