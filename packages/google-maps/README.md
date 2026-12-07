# @gugell/nitro-ui-maps-google-maps

The **Google Maps** engine for [`@gugell/nitro-ui-maps`](../core/README.md). It draws Google's own map
with the Maps SDK for Android and the Maps SDK for iOS, and clusters markers the same way the
other engines do.

|               |                                                                                                                                    |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Android       | Maps SDK for Android (`play-services-maps` 19.2), android-maps-utils 3.19, API 26 and later                                        |
| iOS           | Maps SDK for iOS 11.2 (the `googlemaps/ios-maps-sdk` Swift package), iOS 16 and later                                              |
| NitroUI       | `nitro-ui-renderer` and `nitro-ui-core` 0.3 or 0.4, `nitro-core` (the version your app pins)                                       |
| Native module | `NitroGoogleMaps`, host view `NitroGoogleMapView`                                                                                  |
| Capabilities  | Clustering, rotation, pitch, user location, polylines and polygons with every look and taps; `androidDrawable` / `sfSymbol` glyphs |
| API key       | Yours, in the app's Android manifest and iOS `Info.plist` (below). Never in JavaScript.                                            |

## Install

```bash
pnpm add @gugell/nitro-ui-maps @gugell/nitro-ui-maps-google-maps
bun run nitro-ui prepare
```

Add the package to the app's `app.json` modules:

```json
{ "modules": ["Modules/*", "node_modules/@gugell/nitro-ui-maps-google-maps"] }
```

Documentation: [Google Maps](https://gugell.github.io/nitro-ui-maps/engines/google-maps)

## The API key

Create a key for the **Maps SDK for Android** in the Google Cloud console and restrict it to the
app's package name and signing certificate. The engine never takes the key from JavaScript: the
SDK reads it from the app's manifest, as `com.google.android.geo.API_KEY` meta-data inside
`<application>`. Keep the key itself out of git, for example in the gitignored
`android/local.properties`:

```properties
# android/local.properties (gitignored)
MAPS_API_KEY=AIza...
```

```kotlin
// android/app/build.gradle.kts
import java.util.Properties

val localProperties = Properties().apply {
  val file = rootProject.file("local.properties")
  if (file.exists()) file.reader(Charsets.UTF_8).use { load(it) }
}

android {
  defaultConfig {
    manifestPlaceholders["mapsApiKey"] = localProperties.getProperty("MAPS_API_KEY", "")
  }
}
```

```xml
<!-- android/app/src/main/AndroidManifest.xml -->
<application>
  <meta-data android:name="com.google.android.geo.API_KEY" android:value="${mapsApiKey}" />
</application>
```

On CI, pass the key the same way from a secret. Without the meta-data the Maps SDK throws when the
first map is created; with a wrong key the map draws your markers, lines and shapes over empty
tiles and logs an authorization error.

On iOS, create a key for the **Maps SDK for iOS** (restricted to the app's bundle id) and put it in
`Info.plist` as `GMSApiKey`. The engine reads it once, before the first map. Keep the value out of
git with a build setting:

```xml
<!-- ios/<App>/Info.plist -->
<key>GMSApiKey</key>
<string>$(GMS_API_KEY)</string>
```

```bash
GMS_API_KEY=AIza... bunx nitro-ui ios --release
```

Without it the map logs that the key is missing and draws over empty tiles.

## Create the engine

```ts
import { Platform } from 'nitro-ui-core'
import { createAppleMapsEngine } from '@gugell/nitro-ui-maps-apple-maps'
import { createGoogleMapsEngine } from '@gugell/nitro-ui-maps-google-maps'

const googleMaps = createGoogleMapsEngine({ mapType: 'standard' })
const appleMaps = createAppleMapsEngine()

// Google's map on Android, Apple's on iPhone: both at module scope.
export const engine = Platform.OS === 'android' ? googleMaps : appleMaps
```

Google's map can run on both platforms, or on one next to another engine, as above.
`GOOGLE_MAPS_CAPABILITIES` (and `engine.capabilities`) are the running platform's: the same on both,
except glyphs (`androidDrawable` on Android, `sfSymbol` on iOS).

## The map's look

Set it once on the engine, and per view to override it:

| Option / prop    | What it does                                                                                 | Default    |
| ---------------- | -------------------------------------------------------------------------------------------- | ---------- |
| `mapType`        | `standard`, `satellite`, `hybrid` (imagery with roads and labels) or `terrain`               | `standard` |
| `mapId`          | A map id from the Cloud console (cloud-based styling); read when the map is created          | none       |
| `mapStyle`       | A style JSON from the styling wizard, as text or as its rules; ignored where a map id styles | none       |
| `showsTraffic`   | Google's live traffic on roads                                                               | `false`    |
| `showsBuildings` | 3D buildings when the map is tilted                                                          | `true`     |

```tsx
<MapView engine={googleMaps} mapType="terrain" mapStyle={[{ featureType: 'poi', stylers: [{ visibility: 'off' }] }]} />
```

## How the shared options map to Google Maps

- **Camera**: the shared zoom counts a 512-point world at zoom 0; Google counts a 256-dp one, so
  the engine sends Google the shared zoom + 1 and reports Google's zoom − 1. A camera echoed back
  from `onCameraChange` lands where it was. `userInitiated` is `true` for gestures and for the zoom
  a cluster tap starts, `false` for a new `camera` prop and for `locateUser`. Insets are the map's
  padding: the camera centres in the room they leave and Google's logo moves with them.
- **Markers** are drawn by android-maps-utils' cluster manager on Android and as Google markers on
  iOS, updated by id. The selected one
  wears its `selectedIcon` and is drawn above every other marker, never clustered; a cluster around
  it still counts it. A tap reports `onMarkerPress`; selection stays the app's (`selectedMarkerId`).
- **Clustering**: markers within the style's `radius` (points) merge, up to its `maxZoom` (rounded
  down); above it every marker shows. The grouping is the one MapLibre and Apple Maps use, so the
  same markers draw the same clusters on every engine. Bubbles use the style's steps, colours, border and count (1.2k, 12k). A tap on
  a bubble zooms, centred on its markers, to the first zoom where it splits, and never past the
  first zoom that clusters nothing.
- **Polylines** draw every look. Google's dashes have flat ends, so the engine folds a round or
  square cap into the dash lengths (a dash a width longer, a gap a width shorter) and the line looks
  as on other engines; `dotted` is round dots. A border is a wider line under the line; segment
  colours are style spans; geodesic lines follow the great circle. Taps report `onPolylinePress`.
  On iOS, Google's SDK has no cap or join options: lines take its own, and dashes are drawn as
  repeated stamps of the dash.
- **Polygons** draw holes, fill opacity, outline width and colour, and outline patterns. They take
  taps (`onPolygonPress`) only while the view has that handler, so a tap inside an area is an
  `onMapPress` otherwise.
- **Draw order**: polygons under polylines under markers; within each list, later ones on top.
- **`onMapPress`** fires for taps away from every marker, line and pressable polygon.
- **User location**: Google's blue dot. Its colour can't be changed: `userLocation.color` is
  ignored. The map never asks for the permission by itself; `locateUser()` asks the first time.
- **Attribution**: Google's logo is part of its terms and always shows; `attribution={false}` has
  no effect.

## Permissions

`locateUser()` asks for location the first time. On iOS, add `NSLocationWhenInUseUsageDescription`
to `Info.plist`. On Android it asks for `ACCESS_FINE_LOCATION` (or coarse); declare both in the
app's manifest:

```xml
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
```

## License

MIT
