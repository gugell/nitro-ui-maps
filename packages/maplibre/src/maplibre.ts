import { createMapEngine } from '@gugell/nitro-ui-maps'
import type { MapEngine, MapEngineCapabilities } from '@gugell/nitro-ui-maps'
import { createMapLibreView } from './MapLibreView'
import type { MapLibreEngineOptions, MapLibreViewProps } from './types'

/** What MapLibre Native draws: everything the shared options name, glyphs on both platforms. */
export const MAPLIBRE_CAPABILITIES: MapEngineCapabilities = {
  clustering: true,
  rotation: true,
  pitch: true,
  userLocation: true,
  glyphs: ['sfSymbol', 'androidDrawable'],
}

/** The MapLibre Native engine: its views take `mapStyle` next to the shared props. */
export type MapLibreEngine = MapEngine<MapLibreViewProps>

/**
 * Creates the MapLibre Native engine with this configuration. Create it once at module scope and
 * keep it: each call makes a new view component, so an engine created in a render remounts the map.
 *
 *   export const mapEngine = createMapLibreEngine({ fallbackStyle })
 *   <MapView engine={mapEngine} mapStyle={styleUrl} markers={markers} clustering />
 */
export function createMapLibreEngine(options: MapLibreEngineOptions = {}): MapLibreEngine {
  return createMapEngine<MapLibreViewProps>({
    id: 'maplibre',
    name: 'MapLibre Native',
    capabilities: MAPLIBRE_CAPABILITIES,
    View: createMapLibreView(options),
  })
}
