# @gugell/nitro-ui-maps

A native map view for [NitroUI](https://github.com/margelo) apps, drawn by **MapLibre Native** on
iOS and Android. The platform map owns every gesture (pan with inertia, pinch, double-tap and
two-finger-tap zoom, rotate). Markers are GeoJSON points drawn by style layers, so thousands of them
cost one source update, not thousands of views. The library needs no API key: by default it shows
OpenStreetMap's raster tiles.

| | |
| --- | --- |
| iOS | MapLibre Native 6.26.0 (Swift Package `maplibre-gl-native-distribution`) |
| Android | `org.maplibre.gl:android-sdk-opengl:13.2.0` (Maven Central) |
| NitroUI | `nitro-ui-renderer` 0.3.x, `nitro-core` (the version your app pins) |

## Install (GitHub Packages)

The package is published to GitHub Packages under the `@gugell` scope. GitHub asks for a token even
for public packages: create a classic personal access token with the `read:packages` scope, and
keep it in an environment variable, never in the repo.

With Bun, add a `bunfig.toml` next to your app's `package.json`:

```toml
[install.scopes]
"@gugell" = { url = "https://npm.pkg.github.com/", token = "$GITHUB_PACKAGES_TOKEN" }
```

With npm or pnpm, add an `.npmrc`:

```ini
@gugell:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_PACKAGES_TOKEN}
```

Then install it and let NitroUI find the module:

```bash
bun add @gugell/nitro-ui-maps
bun run nitro-ui prepare
```

`nitro-ui prepare` discovers the module through its `nitro.json`. A module installed through a
symlink (a monorepo link) can be listed in the app's `app.json` instead:
`"modules": ["node_modules/@gugell/nitro-ui-maps"]`.

## Permissions

The map never asks for the location on its own. `locateUser()` asks for when-in-use permission the
first time the app calls it (put it behind a locate button), then centres on the user.

- **iOS**: add `NSLocationWhenInUseUsageDescription` to the app's `Info.plist` (and to each
  `InfoPlist.strings` if the app localises it).
- **Android**: add to the app's `AndroidManifest.xml`:

  ```xml
  <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
  <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
  ```

## Use

```tsx
import { useRef, useState } from 'react'
import { MapView } from '@gugell/nitro-ui-maps'
import type { MapCamera, MapViewHandle } from '@gugell/nitro-ui-maps'

export function Places() {
  const map = useRef<MapViewHandle>(null)
  const [camera, setCamera] = useState<MapCamera>({ latitude: 48.2082, longitude: 16.3738, zoom: 12 })
  return (
    <MapView
      ref={map}
      layout={{ flex: 1 }}
      camera={camera}
      onCameraChange={(settled) => setCamera(settled)}
      markers={[{ id: 'opera', coordinate: { latitude: 48.2031, longitude: 16.3691 } }]}
      onMarkerPress={(id) => console.info('pressed', id)}
      cluster={{ radius: 52, maxZoom: 15, circlePaint: { 'circle-color': '#6D28D9', 'circle-radius': 20 }, countLayout: {}, countPaint: {} }}
      showsUserLocation
    />
  )
}
```

### Props

| Prop | What it does |
| --- | --- |
| `mapStyle` | A MapLibre style object, or a style URL (fetched in JS so the marker layers can be merged in). Default: `OSM_RASTER_STYLE`. |
| `fallbackStyle`, `fetchStyle`, `onStyleError` | The style shown when a URL fails, the fetch used for it, and the failure report. |
| `camera` | The controlled camera (`latitude`, `longitude`, `zoom` in MapLibre's 512-point zoom, optional `heading`). A camera within a screen point of where the map already is doesn't move it, so echoing settled cameras back is safe. Keep the object stable (memoize it). |
| `onCameraChange(camera, userInitiated)` | Fires when the camera settles, after a gesture or a move. |
| `markers` | `{ id, coordinate, image?, properties? }`. A marker with `image` draws that image; one without draws a circle (`pointPaint`). |
| `selectedMarkerId` | Draws that marker above the others, in its own source. |
| `markerImages` | Images drawn natively: `{ name, shape: 'circle' or 'roundedSquare', size, fillColor, borderColor?, borderWidth?, symbol?, symbolColor? }`. `symbol` is an SF Symbol on iOS; Android draws no glyph. |
| `cluster` | Clusters unselected markers: radius, max zoom, and the circle and count paint. Omit to show every marker. A cluster tap zooms to where it splits. |
| `pointPaint` | The circle paint for markers without an image. |
| `onMarkerPress(id)`, `onMapPress(coordinate)` | Single taps (the map waits out a double tap). |
| `insets` | The room the app's overlays take (`top`, `right`, `bottom`, `left` in points). The camera centres in the rest. |
| `scrollEnabled`, `zoomEnabled`, `rotateEnabled`, `pitchEnabled` | Gestures (pitch is off by default). |
| `showsUserLocation`, `userLocationColor` | The user's dot, once the app has permission. |
| `attributionVisible` | MapLibre's attribution button and logo (keep them on unless your style credits its sources elsewhere). |

The ref (`MapViewHandle`) has `locateUser(zoom?)`, which resolves to `'located'`, `'denied'` or
`'unavailable'`.

Pure helpers are exported too: `markerSources`, `markerLayers`, `withMarkerLayers` (the layers the
view adds to your style), `regionForZoom` / `zoomForRegion`, `loadStyle` and `useMapStyle`.

### Styles and keys

`OSM_RASTER_STYLE` uses `tile.openstreetmap.org`, which is fine for development and light use
under the [OSM tile usage policy](https://operations.osmfoundation.org/policies/tiles/). For
production traffic, pass a vector style URL from a tile provider. A provider's **public client
key** inside a style URL (MapTiler, Stadia and similar) ships to every device anyway, so it can live
in app config; restrict it to your app in the provider's dashboard. Never put a secret key there.

## Develop

```bash
bun install
bun test src          # marker sources and layers, regions
bun run typecheck
```

The native code is in `ios/` (Swift) and `android/` (Kotlin); the specs in `src/specs/` generate the
bindings (`nitro-ui prepare` in an app that uses the module writes `nitrogen/`).

## License

MIT
