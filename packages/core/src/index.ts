// @gugell/nitro-ui-maps: one map API for NitroUI apps, drawn by whichever engine the app installs
// (@gugell/nitro-ui-maps-maplibre, …). Screens use MapView and these types; the app picks the engine.
export { MapProvider, MapView, useMapEngine } from './MapProvider'
export { createMapView, type BoundMapView } from './createMapView'
export { defineMapEngine, unsupportedOptions, NO_CAPABILITIES } from './engine'
export { useMapViewOptions } from './useMapViewOptions'
export { structuralKey, useLatestCallback, useStructuralValue } from './stable'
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
export { DEFAULT_CLUSTER_STYLE, DEFAULT_GESTURES, DEFAULT_POINT_STYLE, DEFAULT_USER_LOCATION, NO_INSETS } from './defaults'
export { WORLD_SIZE, regionForZoom, zoomForRegion } from './region'
export type * from './types/geo'
export type * from './types/markers'
export type * from './types/clustering'
export type * from './types/view'
export type * from './types/engine'
export type * from './types/provider'
