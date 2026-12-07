// @gugell/nitro-ui-maps: one map API for NitroUI apps, drawn by whichever engine the app installs
// (@gugell/nitro-ui-maps-maplibre, …). Screens use MapView and these types; the app picks the engine.
export { MapView, type MapViewPropsWithEngine, type MapViewPropsWithProvidedEngine } from './MapView'
export { MapProvider, useProvidedMapEngine } from './MapProvider'
export { createMapView, type BoundMapView } from './createMapView'
export { createMapEngine, getMapEngine, unsupportedOptions, NO_CAPABILITIES } from './engine'
export { useMapEngine } from './useMapEngine'
export { useMapViewOptions } from './useMapViewOptions'
export { sameItems, structuralKey, useLatestCallback, useStableItems, useStructuralValue } from './stable'
export {
  isOnGlobe,
  resolveClustering,
  resolveGestures,
  resolveMapViewOptions,
  resolveMarkerIcon,
  resolveMarkerIcons,
  resolvePointStyle,
  resolveUserLocation,
  validMarkers,
} from './resolve'
export {
  DEFAULT_CLUSTER_STYLE,
  DEFAULT_GESTURES,
  DEFAULT_POINT_STYLE,
  DEFAULT_USER_LOCATION,
  DEFAULT_POLYGON,
  DEFAULT_POLYLINE,
  NO_INSETS,
  POLYLINE_DASHES,
  POLYLINE_PRESETS,
  TRAFFIC_COLORS,
} from './defaults'
export {
  CIRCLE_SEGMENTS,
  circleLine,
  circlePath,
  dashedLine,
  dottedLine,
  flightLine,
  polygonLine,
  regionCorners,
  regionLine,
  routeLine,
  trafficLine,
  walkingLine,
} from './lineFactories'
export { circleShape, polygonShape, regionShape } from './shapeFactories'
export { closedRing, resolvePolygon, resolvePolygons } from './polygons'
export {
  greatCirclePath,
  isCoordinateOnGlobe,
  patternDash,
  polylineRuns,
  resolvePolyline,
  resolvePolylines,
} from './polylines'
export { WORLD_SIZE, regionForZoom, zoomForRegion } from './region'
export type * from './types/geo'
export type * from './types/markers'
export type * from './types/polylines'
export type * from './types/polygons'
export type * from './types/clustering'
export type * from './types/view'
export type * from './types/engine'
export type * from './types/provider'
