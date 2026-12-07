# MapLibre Native

`@gugell/nitro-ui-maps-maplibre` draws maps with MapLibre Native on iOS and Android, from any
MapLibre style. It needs no API key: by default it shows OpenStreetMap's raster tiles.

|               |                                                                                                                                         |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| iOS           | MapLibre Native 6.26.0 (Swift Package `maplibre-gl-native-distribution`)                                                                |
| Android       | `org.maplibre.gl:android-sdk-opengl:13.2.0` (Maven Central)                                                                             |
| NitroUI       | `nitro-ui-renderer` 0.3 or 0.4, `nitro-core` (the version your app pins)                                                                |
| Native module | `NitroMapLibre`, host view `NitroMapLibreView`                                                                                          |
| Capabilities  | clustering, rotation, pitch, user location, `sfSymbol` and `androidDrawable` glyphs, polylines and polygons with every look and presses |

## Create the engine

```ts
import { createMapLibreEngine, OSM_RASTER_STYLE } from '@gugell/nitro-ui-maps-maplibre'

export const engine = createMapLibreEngine({
  defaultStyle: 'https://tiles.example.com/styles/basic/style.json',
  fallbackStyle: OSM_RASTER_STYLE,
  onStyleError: (error) => console.warn(error.message),
})
```

| Option          | What it does                                                                                   | Default                 |
| --------------- | ---------------------------------------------------------------------------------------------- | ----------------------- |
| `defaultStyle`  | The style a view draws when it passes no `mapStyle`: a style object or its URL.                | `OSM_RASTER_STYLE`      |
| `fallbackStyle` | Drawn when a style URL can't be read.                                                          | `OSM_RASTER_STYLE`      |
| `fetchStyle`    | Reads style URLs: `(url) => Promise<{ ok, status, json() }>`. Use it for headers or a cache.   | global `fetch`          |
| `onStyleError`  | Called when a style URL can't be read (the map then draws `fallbackStyle`).                    | none                    |
| `layers`        | Paint and layout merged over the built marker layers; see [Layer overrides](#layer-overrides). | none                    |
| `textFont`      | The font stack of the cluster counts. The style's glyphs must serve it.                        | `['Noto Sans Regular']` |

## View props

On a view with this engine, next to every shared option:

| Prop       | What it does                                                              |
| ---------- | ------------------------------------------------------------------------- |
| `mapStyle` | A MapLibre style object, or its URL. Absent: the engine's `defaultStyle`. |

```tsx
<MapView engine={engine} mapStyle={darkMode ? DARK_URL : LIGHT_URL} markers={markers} />
```

## Styles

A style URL is read in JavaScript, so the engine can merge its marker layers into the document.
While a URL loads, the view takes its space but shows no map yet. If it can't be read, the view draws `fallbackStyle` and
calls `onStyleError`. A style object is used as given.

`OSM_RASTER_STYLE` uses `tile.openstreetmap.org`. That is fine for development and light use, under
the OpenStreetMap tile usage policy. For production, use a vector style from a tile provider.

::: warning Keys in style URLs
A provider's **public client key** in a style URL ships to every device anyway, so restrict it to
your app in the provider's dashboard. Never put a secret key in a style URL.
:::

## Layer overrides

The shared options cover the common looks. For anything else (data-driven colours, halos, fonts),
merge MapLibre `paint` and `layout` over the layers the engine builds:

```ts
createMapLibreEngine({
  layers: {
    // markers without an icon (circle layer)
    point: { paint: { 'circle-color': ['match', ['get', 'category'], 'bar', '#7C3AED', '#0EA5E9'] } },
    // cluster bubbles (circle layer)
    cluster: { paint: { 'circle-opacity': 0.9 } },
    // cluster counts (symbol layer)
    clusterCount: { paint: { 'text-halo-color': 'rgba(0,0,0,0.15)', 'text-halo-width': 1 } },
  },
})
```

`['get', 'category']` reads a marker's `properties.category`.

## How markers are drawn

- All markers are one GeoJSON source, `nitro-maps-markers`, clustered natively when `clustering` is
  on.
- The selected marker is a second, one-feature source, `nitro-maps-selected`, drawn above the
  clusters.
- Icons are style images rendered natively from `markerIcons`. Each one is rendered once and re-sent
  only when it changes.
- A pick changes the selected source and the layer filters. The markers source is left alone.

## Lower-level exports

For tests, or for a custom view built on the same layers:

- `markersGeoJSON`, `markerLayers`, `withMarkerLayers`, `markerFilters`, `markerLayerFilters`
- `markerLayerPaints`, `clusterLayerPaints`, `pointLayerPaint`, `DEFAULT_TEXT_FONT`, `cssColor`
- `loadStyle`, `useMapStyle`, `changedSources`, `useSourceUpdates`
- `MARKERS_SOURCE`, `SELECTED_SOURCE`, `MARKER_LAYERS`, `PRESSABLE_LAYERS`, `MAPLIBRE_CAPABILITIES`

## Permissions

See [The user's location](/guide/user-location#permissions).
