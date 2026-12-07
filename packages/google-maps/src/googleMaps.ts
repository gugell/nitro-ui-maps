import { Platform } from 'nitro-ui-core'
import { createMapEngine } from '@gugell/nitro-ui-maps'
import type { MapEngine, MapEngineCapabilities } from '@gugell/nitro-ui-maps'
import { googleMapsCapabilities } from './capabilities'
import { createGoogleMapsView } from './GoogleMapsView'
import type { GoogleMapsEngineOptions, GoogleMapsViewProps } from './types'

/**
 * What Google Maps draws on the platform the app runs on: everything the shared options name, on
 * Android and iOS alike (glyphs are drawables on Android, SF Symbols on iOS).
 */
export const GOOGLE_MAPS_CAPABILITIES: MapEngineCapabilities = googleMapsCapabilities(Platform.OS)

/** The Google Maps engine: its views take the map's look (`mapType`, `mapStyle`, …) next to the shared props. */
export type GoogleMapsEngine = MapEngine<GoogleMapsViewProps>

/**
 * Creates the Google Maps engine (the Maps SDK for Android and for iOS). Create it once at module scope and
 * keep it: each call makes a new view component, so an engine created in a render remounts the
 * map. The app supplies its API key in its Android manifest and its iOS Info.plist (see the README),
 * never in JavaScript.
 *
 *   export const mapEngine = Platform.OS === 'android' ? createGoogleMapsEngine({ mapType: 'terrain' }) : appleMaps
 *   <MapView engine={mapEngine} markers={markers} polygons={zones} clustering />
 */
export function createGoogleMapsEngine(options: GoogleMapsEngineOptions = {}): GoogleMapsEngine {
  return createMapEngine<GoogleMapsViewProps>({
    id: 'google-maps',
    name: 'Google Maps',
    capabilities: GOOGLE_MAPS_CAPABILITIES,
    View: createGoogleMapsView(options),
  })
}
