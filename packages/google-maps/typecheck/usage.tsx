// Compiled by `pnpm typecheck`, never run or published: the public API composes as the docs say.
import { MapView, circleShape, routeLine, useMapEngine } from '@gugell/nitro-ui-maps'
import type { MapPolygon, MapPolyline } from '@gugell/nitro-ui-maps'
import { createGoogleMapsEngine } from '../src'

const engine = createGoogleMapsEngine({ mapType: 'terrain', showsTraffic: true })

const route: MapPolyline[] = [
  routeLine('route', [
    { latitude: 48.2, longitude: 16.37 },
    { latitude: 48.21, longitude: 16.38 },
  ]),
]

const zones: MapPolygon[] = [
  circleShape('zone', { latitude: 48.2, longitude: 16.37 }, 500, { strokePattern: 'dashed' }),
]

// The engine's own props, typed, over the engine's look.
export const WithEngine = () => (
  <MapView
    engine={engine}
    mapType="hybrid"
    mapStyle={[{ featureType: 'poi', stylers: [{ visibility: 'off' }] }]}
    polylines={route}
    polygons={zones}
    onPolylinePress={() => {}}
    onPolygonPress={() => {}}
    clustering
  />
)
// @ts-expect-error mapType is one of Google's map types
export const WrongType = () => <MapView engine={engine} mapType="mutedStandard" />

// Picked for taps on polygons.
export function Picked() {
  const chosen = useMapEngine([engine], { polygonFeatures: ['press', 'holes'] })
  return chosen ? <MapView engine={chosen} /> : null
}
