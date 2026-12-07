import { createMapEngine } from '@gugell/nitro-ui-maps'
import type { MapEngine, MapEngineCapabilities } from '@gugell/nitro-ui-maps'
import { createAppleMapsView } from './AppleMapsView'
import type { AppleMapsEngineOptions, AppleMapsViewProps } from './types'

/**
 * What Apple Maps draws: everything the shared options name, SF Symbol glyphs, and polylines with
 * every look, taps included. Clusters form where markers overlap (MapKit's rule: the cluster
 * style's look applies, its radius and maxZoom don't).
 */
export const APPLE_MAPS_CAPABILITIES: MapEngineCapabilities = {
  clustering: true,
  rotation: true,
  pitch: true,
  userLocation: true,
  glyphs: ['sfSymbol'],
  polylines: true,
  polylineFeatures: ['pattern', 'border', 'segmentColors', 'geodesic', 'press'],
  polygons: true,
  polygonFeatures: ['holes', 'strokePattern', 'press'],
}

/** The Apple Maps engine: its views take the map's look (`mapType`, `colorScheme`, …) next to the shared props. */
export type AppleMapsEngine = MapEngine<AppleMapsViewProps>

/**
 * Creates the Apple Maps (MapKit) engine, iOS only. Create it once at module scope and keep it:
 * each call makes a new view component, so an engine created in a render remounts the map. On
 * Android the view is empty; pick another engine there.
 *
 *   export const mapEngine = Platform.OS === 'ios' ? createAppleMapsEngine({ mapType: 'mutedStandard' }) : mapLibre
 *   <MapView engine={mapEngine} markers={markers} polylines={routes} clustering />
 */
export function createAppleMapsEngine(options: AppleMapsEngineOptions = {}): AppleMapsEngine {
  return createMapEngine<AppleMapsViewProps>({
    id: 'apple-maps',
    name: 'Apple Maps',
    capabilities: APPLE_MAPS_CAPABILITIES,
    View: createAppleMapsView(options),
  })
}
