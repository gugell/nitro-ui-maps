// Compiled by `pnpm typecheck`, never run or published: the public API composes as the docs say.
import { MapView, useMapEngine } from '@gugell/nitro-ui-maps'
import type { MapPolyline } from '@gugell/nitro-ui-maps'
import { createAppleMapsEngine } from '../src'

const engine = createAppleMapsEngine({ mapType: 'mutedStandard', showsPointsOfInterest: false })

const route: MapPolyline[] = [
  {
    id: 'route',
    coordinates: [
      { latitude: 48.2, longitude: 16.37 },
      { latitude: 48.21, longitude: 16.38 },
    ],
    pattern: 'dashed',
    border: { color: '#FFFFFF', width: 2 },
  },
]

// The engine's own props, typed, over the engine's look.
export const WithEngine = () => (
  <MapView engine={engine} colorScheme="dark" showsTraffic polylines={route} onPolylinePress={() => {}} clustering />
)
// @ts-expect-error mapType is one of Apple's map types
export const WrongType = () => <MapView engine={engine} mapType="terrain" />

// Picked for taps on lines.
export function Picked() {
  const chosen = useMapEngine([engine], { polylineFeatures: ['press'] })
  return chosen ? <MapView engine={chosen} /> : null
}
