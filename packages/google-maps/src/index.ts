// @gugell/nitro-ui-maps-google-maps: the Google Maps engine for @gugell/nitro-ui-maps (Android; an
// empty placeholder on iOS for now).
export { GOOGLE_MAPS_CAPABILITIES, createGoogleMapsEngine, type GoogleMapsEngine } from './googleMaps'
export { GOOGLE_MAPS_ANDROID_CAPABILITIES, GOOGLE_MAPS_IOS_CAPABILITIES, googleMapsCapabilities } from './capabilities'
export {
  POINT_IMAGE,
  googleDash,
  mapStyleJSON,
  nativeClusterStyle,
  nativeImage,
  nativeMarker,
  nativePolygon,
  nativePolyline,
  pointImage,
  withOpacity,
} from './native'
export type * from './types'
