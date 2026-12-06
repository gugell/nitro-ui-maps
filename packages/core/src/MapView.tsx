import type { ReactNode } from 'react'
import { useProvidedMapEngine } from './MapProvider'
import { useMapViewElement } from './renderMapView'
import type { EnginePropsOf, MapEngine } from './types/engine'
import type { MapViewProps } from './types/view'

/** A map view's props with its engine: the shared ones, `engine`, and that engine's own props. */
export type MapViewPropsWithEngine<Engine extends MapEngine<object>> = MapViewProps & {
  readonly engine: Engine
} & EnginePropsOf<Engine>

/** A map view's props with the engine of the nearest MapProvider. */
export type MapViewPropsWithProvidedEngine = MapViewProps & { readonly engine?: undefined }

/**
 * A map. `engine` draws it (as a camera view takes its device), and the view then takes that
 * engine's own props too, typed; without `engine`, the nearest MapProvider's engine draws it.
 *
 *   const engine = createMapLibreEngine()   // module scope
 *   <MapView engine={engine} mapStyle={styleUrl} camera={camera} markers={markers} clustering />
 */
export function MapView<Engine extends MapEngine<object>>(props: MapViewPropsWithEngine<Engine>): ReactNode
export function MapView(props: MapViewPropsWithProvidedEngine): ReactNode
export function MapView(props: MapViewPropsWithEngine<MapEngine<object>> | MapViewPropsWithProvidedEngine): ReactNode {
  const { engine: given, ...rest } = props
  const provided = useProvidedMapEngine()
  const engine = given ?? provided
  if (!engine) throw new Error('MapView needs an engine: pass engine={…}, or put a <MapProvider engine={…}> above it')
  return useMapViewElement(engine, rest)
}
