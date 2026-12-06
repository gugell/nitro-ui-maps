import { useMapViewElement } from './renderMapView'
import type { MapEngine } from './types/engine'
import type { MapViewProps } from './types/view'

/** A map view bound to one engine. */
export type BoundMapView<EngineProps extends object> = ((props: MapViewProps & EngineProps) => ReturnType<typeof useMapViewElement>) & { displayName: string }

/**
 * A map view bound to an engine: takes the shared options and that engine's own props, typed.
 * Call it once at module scope (not in a render), so the component keeps its identity.
 *
 *   const CityMap = createMapView(maplibre({ fallbackStyle }))
 *   <CityMap mapStyle={styleUrl} markers={markers} clustering />
 */
export function createMapView<EngineProps extends object>(engine: MapEngine<EngineProps>): BoundMapView<EngineProps> {
  const View = (props: MapViewProps & EngineProps) => useMapViewElement(engine, props)
  return Object.assign(View, { displayName: `MapView(${engine.id})` })
}
