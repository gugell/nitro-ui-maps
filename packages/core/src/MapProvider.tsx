import { createContext, useContext } from 'react'
import type { MapEngine } from './types/engine'
import type { MapProviderProps } from './types/provider'

const EngineContext = createContext<MapEngine | null>(null)

/**
 * The engine a `MapView` without an `engine` prop draws with: set it once at the app's root and
 * screens needn't import it. Only an engine whose own props are all optional fits here (such a
 * `MapView` can't be given them); pass any other engine to the view itself.
 */
export function MapProvider<EngineProps extends object>({ engine, children }: MapProviderProps<EngineProps>) {
  return <EngineContext value={engine}>{children}</EngineContext>
}

/** The engine of the nearest MapProvider, or null. */
export function useProvidedMapEngine(): MapEngine | null {
  return useContext(EngineContext)
}
