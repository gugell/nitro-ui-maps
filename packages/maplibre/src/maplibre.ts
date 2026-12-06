import { defineMapEngine } from '@gugell/nitro-ui-maps'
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

/**
 * The MapLibre Native engine, configured. Call once at module scope and keep the engine: each call
 * makes a new view component, so a new engine in a render remounts the native map.
 *
 *   const engine = maplibre({ fallbackStyle, layers: { clusterCount: { paint: { 'text-halo-width': 1 } } } })
 *   <MapProvider engine={engine}>…</MapProvider>        // screens use MapView
 *   const CityMap = createMapView(engine)               // or a view that takes mapStyle, typed
 */
export function maplibre(options: MapLibreEngineOptions = {}): MapEngine<MapLibreViewProps> {
  return defineMapEngine<MapLibreViewProps>({ id: 'maplibre', capabilities: MAPLIBRE_CAPABILITIES, View: createMapLibreView(options) })
}
