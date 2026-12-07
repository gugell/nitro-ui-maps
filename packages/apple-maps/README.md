# @gugell/nitro-ui-maps-apple-maps

The **Apple Maps** engine for [`@gugell/nitro-ui-maps`](../core/README.md). It draws maps with MapKit, Apple's own map, on iOS. It needs no API
key and adds no dependency: MapKit ships with iOS.

|               |                                                                                                                   |
| ------------- | ----------------------------------------------------------------------------------------------------------------- |
| iOS           | MapKit (`MKMapView`), iOS 16 and later                                                                            |
| Android       | None: the view is empty there, so pick another engine for Android                                                 |
| NitroUI       | `nitro-ui-renderer` 0.3 or 0.4, `nitro-core` (the version your app pins)                                          |
| Native module | `NitroAppleMaps`, host view `NitroAppleMapView`                                                                   |
| Capabilities  | clustering, rotation, pitch, user location, `sfSymbol` glyphs, polylines and polygons with every look and presses |

## Install

```bash
pnpm add @gugell/nitro-ui-maps @gugell/nitro-ui-maps-apple-maps
bun run nitro-ui prepare
```

Documentation: [Apple Maps](https://gugell.github.io/nitro-ui-maps/engines/apple-maps)

## Create the engine

```ts
import { Platform } from 'nitro-ui-core'
import { createAppleMapsEngine } from '@gugell/nitro-ui-maps-apple-maps'
import { createMapLibreEngine } from '@gugell/nitro-ui-maps-maplibre'

const appleMaps = createAppleMapsEngine({ mapType: 'mutedStandard', showsPointsOfInterest: false })
const mapLibre = createMapLibreEngine()

// Apple's map on iPhone, MapLibre on Android: both at module scope.
export const engine = Platform.OS === 'ios' ? appleMaps : mapLibre
```

The package installs on Android too (its view is an empty placeholder), so one app can depend on
both engines.

## The map's look

Set it once on the engine, and per view to override it:

| Option / prop           | What it does                                                                           | Default    |
| ----------------------- | -------------------------------------------------------------------------------------- | ---------- |
| `mapType`               | `standard`, `mutedStandard` (quieter, lets your data stand out), `satellite`, `hybrid` | `standard` |
| `colorScheme`           | `system`, `light` or `dark`                                                            | `system`   |
| `showsPointsOfInterest` | Apple's own places: shops, stations, sights                                            | `true`     |
| `showsTraffic`          | Apple's live traffic on roads                                                          | `false`    |

```tsx
<MapView engine={appleMaps} colorScheme="dark" showsTraffic polylines={routes} />
```

## How the shared options map to MapKit

- **Camera**: MapKit has no zoom level. The engine converts the shared zoom (a 512-point world at
  zoom 0) to a camera altitude, measured on the map itself, so a camera echoed back from
  `onCameraChange` lands where it was. Insets keep the camera centred in the room they leave and
  move Apple's compass and legal label with them.
- **Markers** are annotations, updated in place by id. The selected one wears its `selectedIcon`,
  draws above the rest and always shows (a cluster around it still counts it). A tap reports `onMarkerPress`; selection stays the app's
  (`selectedMarkerId`).
- **Clustering** works as MapLibre's does: at each whole zoom up to `maxZoom`, markers within
  `radius` points of each other merge into one bubble at their centre, and above `maxZoom` every
  marker shows. The whole cluster style applies. A tap on a bubble centres it at the zoom where it
  splits.
- **Polylines** are MapKit overlays above roads and below road labels, as Apple Maps draws its own
  routes. Every look is drawn, geodesic lines with `MKGeodesicPolyline`, and taps report
  `onPolylinePress` (the top line within a few points of the finger).
- **Polygons** are MapKit polygon overlays under every line, holes as interior polygons. A tap
  inside one (outside its holes) reports `onPolygonPress`.
- **Gestures**: MapKit's own. A tap reports `onMapPress` only once the map's double-tap, pinch and
  rotation have failed, so zooming or turning the map never also presses.
- **Attribution**: Apple's legal label always shows; `attribution={false}` has no effect.

## Permissions

The map never asks for the location by itself; `locateUser()` asks the first time. Add
`NSLocationWhenInUseUsageDescription` to the app's `Info.plist`.

## License

MIT
