// The one place defaults live: engines receive resolved options and never apply their own, so a
// map looks the same on every engine.
import type { MapClusterStyle } from './types/clustering'
import type { MapInsets } from './types/geo'
import type { MapPointStyle } from './types/markers'
import type { MapPolygonDefaults } from './types/polygons'
import type { MapPolylineDashes, MapPolylineDefaults, MapPolylinePresets, MapTrafficColors } from './types/polylines'
import type { MapGestures, MapUserLocation } from './types/view'

export const WHITE = '#FFFFFF'

export const DEFAULT_POINT_STYLE: MapPointStyle = {
  color: '#7C3AED',
  radius: 8,
  borderColor: WHITE,
  borderWidth: 3,
}

export const DEFAULT_CLUSTER_STYLE: MapClusterStyle = {
  radius: 50,
  maxZoom: 14,
  steps: [
    { minCount: 1, diameter: 40, color: '#7C3AED' },
    { minCount: 10, diameter: 52, color: '#6D28D9' },
    { minCount: 50, diameter: 64, color: '#5B21B6' },
  ],
  borderColor: WHITE,
  borderWidth: 3,
  textColor: WHITE,
  textSize: 13,
}

export const DEFAULT_GESTURES: MapGestures = { pan: true, zoom: true, rotate: true, pitch: false }

export const DEFAULT_USER_LOCATION: MapUserLocation = { visible: false, color: null }

export const NO_INSETS: MapInsets = { top: 0, right: 0, bottom: 0, left: 0 }

export const DEFAULT_ICON_BORDER_WIDTH = 2

/** A polyline's look when it says nothing: the point colour, 4 points wide, round ends and joins. */
export const DEFAULT_POLYLINE: MapPolylineDefaults = {
  color: DEFAULT_POINT_STYLE.color,
  width: 4,
  cap: 'round',
  join: 'round',
}

/**
 * The named patterns, in multiples of the line width. Round caps add half a width to each end of a
 * dash, so `dotted` (no length, two widths apart) draws round dots one width apart.
 */
export const POLYLINE_DASHES: MapPolylineDashes = {
  dashed: [2, 2.5],
  dotted: [0, 2],
}

/** The looks `routeLine`, `walkingLine`, `flightLine` and `trafficLine` start from; a style you pass wins. */
export const POLYLINE_PRESETS: MapPolylinePresets = {
  route: { width: 6, border: { color: '#FFFFFF', width: 2 } },
  walk: { width: 4, pattern: 'dotted' },
  flight: { width: 3, pattern: 'dashed', geodesic: true },
  traffic: { width: 6, border: { color: '#FFFFFF', width: 2 } },
}

/** Traffic colours: green when free, amber when slow, red when heavy, dark red when stopped. */
export const TRAFFIC_COLORS: MapTrafficColors = {
  free: '#34C759',
  slow: '#FF9500',
  heavy: '#FF3B30',
  stopped: '#8E1B1B',
}

/** A polygon's look when it says nothing: the point colour at a quarter opacity, a 2-point outline. */
export const DEFAULT_POLYGON: MapPolygonDefaults = {
  fillColor: DEFAULT_POINT_STYLE.color,
  fillOpacity: 0.25,
  strokeWidth: 2,
}
