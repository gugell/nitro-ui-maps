import type { ReactNode } from 'react'
import { useMapViewElement } from './renderMapView'
import type { MapEngine } from './types/engine'
import type { MapViewProps } from './types/view'

/** A map view bound to one engine. */
export type BoundMapView<EngineProps extends object> = ((props: MapViewProps & EngineProps) => ReactNode) & {
  displayName: string
}

/**
 * A map view bound to an engine, for an app that draws every map with one: takes the shared options
 * and that engine's own props, typed, with no `engine` prop. Call it once at module scope.
 *
 *   const CityMap = createMapView(createMapLibreEngine({ fallbackStyle }))
 *   <CityMap mapStyle={styleUrl} markers={markers} clustering />
 */
export function createMapView<EngineProps extends object>(engine: MapEngine<EngineProps>): BoundMapView<EngineProps> {
  const View = (props: MapViewProps & EngineProps) => useMapViewElement(engine, props)
  return Object.assign(View, { displayName: `MapView(${engine.id})` })
}
