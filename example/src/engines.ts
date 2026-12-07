// The engines this platform can show, created once each (a new engine value remounts the map).
import type { MapEngine } from '@gugell/nitro-ui-maps'
import { createAppleMapsEngine } from '@gugell/nitro-ui-maps-apple-maps'
import { createGoogleMapsEngine } from '@gugell/nitro-ui-maps-google-maps'
import { createMapLibreEngine } from '@gugell/nitro-ui-maps-maplibre'
import { Platform } from 'nitro-ui-core'

/** An engine the example can switch to. */
export interface ExampleEngine {
  readonly label: string
  readonly engine: MapEngine
}

const mapLibre: ExampleEngine = { label: 'MapLibre', engine: createMapLibreEngine() }
const appleMaps: ExampleEngine = { label: 'Apple Maps', engine: createAppleMapsEngine() }
const googleMaps: ExampleEngine = { label: 'Google Maps', engine: createGoogleMapsEngine() }

export const ENGINES: readonly ExampleEngine[] =
  Platform.OS === 'ios' ? [appleMaps, googleMaps, mapLibre] : [googleMaps, mapLibre]
