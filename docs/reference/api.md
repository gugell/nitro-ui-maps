# API reference

## `@gugell/nitro-ui-maps`

### Components

| Export                  | What it is                                                                                                      |
| ----------------------- | --------------------------------------------------------------------------------------------------------------- |
| `MapView`               | A map. With `engine`, it takes that engine's props too; without it, it uses the nearest `MapProvider`'s engine. |
| `MapProvider`           | Provides an engine (one whose own props are all optional) to the `MapView`s below it.                           |
| `createMapView(engine)` | A map component bound to one engine, taking its props. Call it at module scope.                                 |

### Engines

| Export                                      | What it is                                                                            |
| ------------------------------------------- | ------------------------------------------------------------------------------------- |
| `createMapEngine(definition)`               | Makes an engine (for engine packages): checks the id, fills capabilities, freezes it. |
| `getMapEngine(engines, filter?)`            | The engine that best fits `{ needs, glyphs }`; ties go to the earlier one.            |
| `useMapEngine(engines, filter?)`            | `getMapEngine` for a component, stable across renders.                                |
| `useProvidedMapEngine()`                    | The nearest `MapProvider`'s engine, or `null`.                                        |
| `unsupportedOptions(options, capabilities)` | The options an engine would ignore, as messages.                                      |
| `NO_CAPABILITIES`                           | All capabilities off: what undeclared ones default to.                                |

### `MapView` options

| Option                                        | Type                                  | Default               |
| --------------------------------------------- | ------------------------------------- | --------------------- |
| `camera`                                      | `MapCamera`                           | the engine's start    |
| `onCameraChange(camera, userInitiated)`       | callback                              |                       |
| `markers`                                     | `readonly MapMarker[]`                | `[]`                  |
| `selectedMarkerId`                            | `string \| null`                      | `null`                |
| `markerIcons`                                 | `readonly MapMarkerIcon[]`            | `[]`                  |
| `pointStyle`                                  | `Partial<MapPointStyle>`              | `DEFAULT_POINT_STYLE` |
| `clustering`                                  | `boolean \| Partial<MapClusterStyle>` | off                   |
| `gestures`                                    | `Partial<MapGestures>`                | `DEFAULT_GESTURES`    |
| `userLocation`                                | `boolean \| Partial<MapUserLocation>` | hidden                |
| `insets`                                      | `MapInsets`                           | `NO_INSETS`           |
| `attribution`                                 | `boolean`                             | `true`                |
| `onMarkerPress(id)`, `onMapPress(coordinate)` | callbacks                             |                       |
| `ref`                                         | `Ref<MapViewHandle>`                  |                       |

Plus NitroUI's shared layout and style props (`layout`, …).

### Types

| Type                     | Shape                                                                               |
| ------------------------ | ----------------------------------------------------------------------------------- |
| `MapEngine<EngineProps>` | `{ id, name, capabilities, View(props) }`                                           |
| `MapEngineCapabilities`  | `{ clustering, rotation, pitch, userLocation, glyphs }`                             |
| `MapEngineFilter`        | `{ needs?: MapEngineFeature[], glyphs?: MapGlyphKind[] }`                           |
| `MapEngineViewProps<P>`  | What an engine's `View` receives: resolved options, layout, ref, and `P`.           |
| `EnginePropsOf<E>`       | An engine's own props.                                                              |
| `MapCamera`              | `{ latitude, longitude, zoom, heading? }`                                           |
| `MapMarker`              | `{ id, coordinate, icon?, selectedIcon?, properties? }`                             |
| `MapMarkerIcon`          | `{ name, shape, size, fillColor, borderColor?, borderWidth?, glyph?, glyphColor? }` |
| `MapGlyph`               | `{ sfSymbol?, androidDrawable? }`                                                   |
| `MapPointStyle`          | `{ color, radius, borderColor, borderWidth }`                                       |
| `MapClusterStyle`        | `{ radius, maxZoom, steps, borderColor, borderWidth, textColor, textSize }`         |
| `MapGestures`            | `{ pan, zoom, rotate, pitch }`                                                      |
| `MapUserLocation`        | `{ visible, color }`                                                                |
| `MapInsets`              | `{ top, right, bottom, left }`                                                      |
| `MapViewHandle`          | `{ locateUser(zoom?): Promise<'located' \| 'denied' \| 'unavailable'> }`            |

### Helpers

- **Resolving:** `resolveMapViewOptions`, `useMapViewOptions`, `resolveClustering`,
  `resolveGestures`, `resolvePointStyle`, `resolveUserLocation`, `resolveMarkerIcon(s)`,
  `validMarkers`, `isOnGlobe`.
- **Geometry:** `regionForZoom(camera, size)`, `zoomForRegion(region, size)`, `WORLD_SIZE`.
- **Stable identities:** `useStructuralValue`, `useStableItems`, `useLatestCallback`,
  `structuralKey`, `sameItems`.
- **Defaults:** `DEFAULT_POINT_STYLE`, `DEFAULT_CLUSTER_STYLE`, `DEFAULT_GESTURES`,
  `DEFAULT_USER_LOCATION`, `NO_INSETS`.

## `@gugell/nitro-ui-maps-maplibre`

| Export                          | What it is                                                                          |
| ------------------------------- | ----------------------------------------------------------------------------------- |
| `createMapLibreEngine(options)` | The MapLibre Native engine; see [MapLibre Native](/engines/maplibre).               |
| `MapLibreEngine`                | `MapEngine<MapLibreViewProps>`                                                      |
| `MapLibreEngineOptions`         | `{ defaultStyle?, fallbackStyle?, fetchStyle?, onStyleError?, layers?, textFont? }` |
| `MapLibreViewProps`             | `{ mapStyle? }`                                                                     |
| `OSM_RASTER_STYLE`              | A raster style on OpenStreetMap's tiles.                                            |
| `MAPLIBRE_CAPABILITIES`         | What the engine draws.                                                              |
