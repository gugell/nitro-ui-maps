// Compiled by `pnpm typecheck`, never run or published: the public API composes as the README says.
import { MapProvider, MapView, createMapView, defineMapEngine } from '@gugell/nitro-ui-maps'
import type { MapEngineViewProps } from '@gugell/nitro-ui-maps'
import { OSM_RASTER_STYLE, maplibre } from '../src'

const engine = maplibre({ fallbackStyle: OSM_RASTER_STYLE, layers: { clusterCount: { paint: { 'text-halo-width': 1 } } } })

// A screen that doesn't know the engine.
export const Screen = () => (
  <MapProvider engine={engine}>
    <MapView camera={{ latitude: 48.2, longitude: 16.37, zoom: 12 }} clustering userLocation={{ color: '#1777F2' }} gestures={{ pitch: false }} />
  </MapProvider>
)

// A view bound to the engine takes its own props, typed.
const CityMap = createMapView(engine)
export const City = () => <CityMap mapStyle="https://tiles.example/style.json" markers={[]} />
// @ts-expect-error mapStyle is a style document or URL, not a number
export const Wrong = () => <CityMap mapStyle={3} />

// An engine with a required prop can't sit in a MapProvider (MapView would never pass it).
interface NeedsKey { readonly apiKey: string }
const keyed = defineMapEngine<NeedsKey>({ id: 'keyed', View: (_: MapEngineViewProps<NeedsKey>) => null })
// @ts-expect-error apiKey is required, so this engine can't be provided
export const Provided = () => <MapProvider engine={keyed}>{null}</MapProvider>
const KeyedMap = createMapView(keyed)
export const Keyed = () => <KeyedMap apiKey="public-key" />
