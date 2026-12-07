import type { MapEngineCapabilities } from '@gugell/nitro-ui-maps'

/**
 * What Google Maps draws on Android: everything the shared options name, drawable glyphs, and
 * polylines and polygons with every look, taps on both included.
 */
export const GOOGLE_MAPS_ANDROID_CAPABILITIES: MapEngineCapabilities = {
  clustering: true,
  rotation: true,
  pitch: true,
  userLocation: true,
  glyphs: ['androidDrawable'],
  polylines: true,
  polylineFeatures: ['pattern', 'border', 'segmentColors', 'geodesic', 'press'],
  polygons: true,
  polygonFeatures: ['holes', 'strokePattern', 'press'],
}

/**
 * What Google Maps draws on iOS: the same as on Android, with SF Symbol glyphs. Line caps and joins
 * are Google's own there (the iOS SDK has no options for them).
 */
export const GOOGLE_MAPS_IOS_CAPABILITIES: MapEngineCapabilities = {
  ...GOOGLE_MAPS_ANDROID_CAPABILITIES,
  glyphs: ['sfSymbol'],
}

/** The capabilities on a platform. */
export const googleMapsCapabilities = (os: 'ios' | 'android'): MapEngineCapabilities =>
  os === 'android' ? GOOGLE_MAPS_ANDROID_CAPABILITIES : GOOGLE_MAPS_IOS_CAPABILITIES
