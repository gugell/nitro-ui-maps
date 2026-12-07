import { Platform } from 'nitro-ui-core'
import { createMapEngine } from '@gugell/nitro-ui-maps'
import type { MapEngine, MapEngineCapabilities } from '@gugell/nitro-ui-maps'
import { googleMapsCapabilities } from './capabilities'
import { createGoogleMapsView } from './GoogleMapsView'
import type { GoogleMapsEngineOptions, GoogleMapsViewProps } from './types'

/**
 * What Google Maps draws on the platform the app runs on: everything on Android; nothing yet on
 * iOS, where the view is an empty placeholder (pick another engine there).
 */
export const GOOGLE_MAPS_CAPABILITIES: MapEngineCapabilities = googleMapsCapabilities(Platform.OS)

/** The Google Maps engine: its views take the map's look (`mapType`, `mapStyle`, …) next to the shared props. */
export type GoogleMapsEngine = MapEngine<GoogleMapsViewProps>

/**
 * Creates the Google Maps engine (the Maps SDK for Android). Create it once at module scope and
 * keep it: each call makes a new view component, so an engine created in a render remounts the
 * map. The app supplies its API key in its Android manifest (see the README), never in JavaScript.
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
