import { createContext, useContext } from 'react'
import { useMapViewElement } from './renderMapView'
import type { MapProviderProps } from './types/provider'
import type { MapEngine, NoEngineProps } from './types/engine'
import type { MapViewProps } from './types/view'

const EngineContext = createContext<MapEngine<NoEngineProps> | null>(null)

/**
 * The engine every `MapView` below draws with: pick it once at the app's root and screens stay
 * engine-agnostic. Only an engine whose own props are all optional fits here (a `MapView` passes
 * none); for an engine's props, use `createMapView(engine)`.
 */
export function MapProvider<EngineProps extends object>({ engine, children }: MapProviderProps<EngineProps>) {
  // Sound, though TypeScript can't see it: ProvidableMapEngine admits only engines whose own props
  // are all optional, and a MapView passes none of them.
  const provided = engine as unknown as MapEngine<NoEngineProps>
  return <EngineContext value={provided}>{children}</EngineContext>
}

/** The engine of the nearest MapProvider. */
export function useMapEngine(): MapEngine<NoEngineProps> {
  const engine = useContext(EngineContext)
  if (!engine) throw new Error('MapView needs a <MapProvider engine={…}> above it (or use createMapView(engine))')
  return engine
}

/** A map drawn by the engine of the nearest MapProvider. */
export function MapView(props: MapViewProps) {
  return useMapViewElement(useMapEngine(), props)
}
