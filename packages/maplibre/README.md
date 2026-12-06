# @gugell/nitro-ui-maps-maplibre

The **MapLibre Native** engine for [`@gugell/nitro-ui-maps`](../core/README.md), on iOS and
Android. The platform map owns every gesture (pan with inertia, pinch, double-tap and two-finger-tap
zoom, rotate, pitch). Markers are GeoJSON points drawn by style layers, so thousands of them cost
one source update, not thousands of views. No API key needed: by default it shows OpenStreetMap's
raster tiles.

|               |                                                                          |
| ------------- | ------------------------------------------------------------------------ |
| iOS           | MapLibre Native 6.26.0 (Swift Package `maplibre-gl-native-distribution`) |
| Android       | `org.maplibre.gl:android-sdk-opengl:13.2.0` (Maven Central)              |
| NitroUI       | `nitro-ui-renderer` 0.3 or 0.4, `nitro-core` (the version your app pins) |
| Native module | `NitroMapLibre`, host view `NitroMapLibreView`                           |

## Install

From npm:

```bash
pnpm add @gugell/nitro-ui-maps @gugell/nitro-ui-maps-maplibre
bun run nitro-ui prepare
```

`nitro-ui prepare` finds the module through its `nitro.json`. A module installed through a symlink
(a monorepo link) can be listed in the app's `app.json`:
`"modules": ["node_modules/@gugell/nitro-ui-maps-maplibre"]`.

## Permissions

The map never asks for the location by itself; `locateUser()` asks the first time.

- **iOS**: `NSLocationWhenInUseUsageDescription` in `Info.plist`.
- **Android**: `ACCESS_COARSE_LOCATION` and `ACCESS_FINE_LOCATION` in `AndroidManifest.xml`.

## Use

```tsx
import { createMapView } from '@gugell/nitro-ui-maps'
import { OSM_RASTER_STYLE, maplibre } from '@gugell/nitro-ui-maps-maplibre'

const CityMap = createMapView(
  maplibre({
    fallbackStyle: OSM_RASTER_STYLE,
    onStyleError: (error) => console.warn(error.message),
    layers: { clusterCount: { paint: { 'text-halo-color': 'rgba(0,0,0,0.15)', 'text-halo-width': 1 } } },
  }),
)

<CityMap
  layout={{ flex: 1 }}
  mapStyle={styleUrl}
  camera={camera}
  onCameraChange={setCamera}
  markers={markers}
  markerIcons={[{ name: 'bar', shape: 'circle', size: 24, fillColor: '#7C3AED', glyph: { sfSymbol: 'wineglass', androidDrawable: 'ic_bar' } }]}
  clustering
  userLocation
/>
```

### Engine options (`maplibre(options)`)

| Option                       | What it does                                                                                                                                                                                                        |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `defaultStyle`               | The style a view draws without `mapStyle`. Default `OSM_RASTER_STYLE`.                                                                                                                                              |
| `fallbackStyle`              | Drawn when a style URL can't be read. Default `OSM_RASTER_STYLE`.                                                                                                                                                   |
| `fetchStyle`, `onStyleError` | How style URLs are read (default `fetch`), and the failure report.                                                                                                                                                  |
| `textFont`                   | The font stack of cluster counts; the style must serve it. Default `['Noto Sans Regular']`.                                                                                                                         |
| `layers`                     | MapLibre `paint` / `layout` merged over the built `point`, `cluster` and `clusterCount` layers: data-driven colours (`['get', 'category']` from marker `properties`), halos, anything the shared options don't say. |

Call `maplibre()` once at module scope: each call makes a new view component.

### View props (`createMapView(engine)`)

| Prop       | What it does                                                                                |
| ---------- | ------------------------------------------------------------------------------------------- |
| `mapStyle` | A MapLibre style object, or a style URL (read in JS so the marker layers can be merged in). |

Plus every shared option of the core's `MapView`.

### Styles and keys

`OSM_RASTER_STYLE` uses `tile.openstreetmap.org`: fine for development and light use under the
[OSM tile usage policy](https://operations.osmfoundation.org/policies/tiles/). For production,
pass a vector style URL from a tile provider. A provider's **public client key** in a style URL
ships to every device anyway; restrict it to your app in the provider's dashboard. Never put a
secret key there.

### Lower-level helpers

`markerSources`, `markerLayers`, `withMarkerLayers`, `markerLayerPaints`, `clusterLayerPaints`,
`pointLayerPaint`, `cssColor`, `loadStyle` and `useMapStyle`: what the view builds, for tests or a
custom view.

## License

MIT
