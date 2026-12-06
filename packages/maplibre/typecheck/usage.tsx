// Compiled by `pnpm typecheck`, never run or published: the public API composes as the docs say.
import { MapProvider, MapView, createMapEngine, createMapView, getMapEngine, useMapEngine } from '@gugell/nitro-ui-maps'
import { OSM_RASTER_STYLE, createMapLibreEngine } from '../src'

const engine = createMapLibreEngine({
  fallbackStyle: OSM_RASTER_STYLE,
  layers: { clusterCount: { paint: { 'text-halo-width': 1 } } },
})

// The engine as a prop: the view takes its own props, typed.
export const WithEngine = () => <MapView engine={engine} mapStyle="https://tiles.example/style.json" clustering />
// @ts-expect-error mapStyle is a style document or URL, not a number
export const WrongStyle = () => <MapView engine={engine} mapStyle={3} />

// A screen that doesn't know the engine: the provider's draws it, and engine props aren't taken.
export const Provided = () => (
  <MapProvider engine={engine}>
    <MapView
      camera={{ latitude: 48.2, longitude: 16.37, zoom: 12 }}
      userLocation={{ color: '#1777F2' }}
      gestures={{ pitch: false }}
    />
  </MapProvider>
)
// @ts-expect-error without engine={…} the view can't know mapStyle
export const ProvidedStyle = () => <MapView mapStyle="https://tiles.example/style.json" />

// A view bound to the engine.
const CityMap = createMapView(engine)
export const City = () => <CityMap mapStyle="https://tiles.example/style.json" markers={[]} />

// An engine with a required prop: the view must pass it, and no provider can hold it.
interface NeedsKey {
  readonly apiKey: string
}
const keyed = createMapEngine<NeedsKey>({ id: 'keyed', View: () => null })
export const Keyed = () => <MapView engine={keyed} apiKey="public-key" />
// @ts-expect-error apiKey is required
export const KeyedMissing = () => <MapView engine={keyed} />
// @ts-expect-error apiKey is required, so this engine can't be provided
export const KeyedProvided = () => <MapProvider engine={keyed}>{null}</MapProvider>

// Picking one of several engines; capabilities say what the pick lacks.
const basic = createMapEngine({ id: 'basic', View: () => null })
export const picked = getMapEngine([basic, engine], { needs: ['clustering'] })
export function Picked() {
  const chosen = useMapEngine([basic, engine], { needs: ['clustering'] })
  return chosen ? <MapView engine={chosen} clustering={chosen.capabilities.clustering} /> : null
}
