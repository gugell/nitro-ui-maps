# API reference

## `@gugell/nitro-ui-maps`

### Components

| Export                  | What it is                                                                                                      |
| ----------------------- | --------------------------------------------------------------------------------------------------------------- |
| `MapView`               | A map. With `engine`, it takes that engine's props too; without it, it uses the nearest `MapProvider`'s engine. |
| `MapProvider`           | Provides an engine (one whose own props are all optional) to the `MapView`s below it.                           |
| `createMapView(engine)` | A map component bound to one engine, taking its props. Call it at module scope.                                 |

### Engines

| Export                                      | What it is                                                                                                    |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `createMapEngine(definition)`               | Makes an engine (for engine packages): checks the id, fills capabilities, freezes it.                         |
| `getMapEngine(engines, filter?)`            | The engine that best fits `{ needs, glyphs, polylineFeatures, polygonFeatures }`; ties go to the earlier one. |
| `useMapEngine(engines, filter?)`            | `getMapEngine` for a component, stable across renders.                                                        |
| `useProvidedMapEngine()`                    | The nearest `MapProvider`'s engine, or `null`.                                                                |
| `unsupportedOptions(options, capabilities)` | The options an engine would ignore, as messages.                                                              |
| `NO_CAPABILITIES`                           | All capabilities off: what undeclared ones default to.                                                        |

### `MapView` options

| Option                                        | Type                                  | Default               |
| --------------------------------------------- | ------------------------------------- | --------------------- |
| `camera`                                      | `MapCamera`                           | the engine's start    |
| `onCameraChange(camera, userInitiated)`       | callback                              |                       |
| `markers`                                     | `readonly MapMarker[]`                | `[]`                  |
| `selectedMarkerId`                            | `string \| null`                      | `null`                |
| `polylines`                                   | `readonly MapPolyline[]`              | `[]`                  |
| `onPolylinePress(id)`                         | callback                              |                       |
| `polygons`                                    | `readonly MapPolygon[]`               | `[]`                  |
| `onPolygonPress(id)`                          | callback                              |                       |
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

| Type                     | Shape                                                                                                           |
| ------------------------ | --------------------------------------------------------------------------------------------------------------- |
| `MapEngine<EngineProps>` | `{ id, name, capabilities, View(props) }`                                                                       |
| `MapEngineCapabilities`  | `{ clustering, rotation, pitch, userLocation, glyphs, polylines, polylineFeatures, polygons, polygonFeatures }` |
| `MapEngineFilter`        | `{ needs?: MapEngineFeature[], glyphs?: MapGlyphKind[], polylineFeatures?, polygonFeatures? }`                  |
| `MapEngineViewProps<P>`  | What an engine's `View` receives: resolved options, layout, ref, and `P`.                                       |
| `EnginePropsOf<E>`       | An engine's own props.                                                                                          |
| `MapCamera`              | `{ latitude, longitude, zoom, heading? }`                                                                       |
| `MapMarker`              | `{ id, coordinate, icon?, selectedIcon?, properties? }`                                                         |
| `MapMarkerIcon`          | `{ name, shape, size, fillColor, borderColor?, borderWidth?, glyph?, glyphColor? }`                             |
| `MapGlyph`               | `{ sfSymbol?, androidDrawable? }`                                                                               |
| `MapPolyline`            | `{ id, coordinates, color?, width?, pattern?, border?, segmentColors?, geodesic?, cap?, join? }`                |
| `ResolvedMapPolyline`    | What an engine draws: defaults applied, `dash` in widths, `runs` per colour, `features`.                        |
| `MapPolygon`             | `{ id, coordinates, holes?, fillColor?, fillOpacity?, strokeColor?, strokeWidth?, strokePattern? }`             |
| `MapPolygonStyle`        | A polygon's look and holes, without `id` and `coordinates`: what the shape factories take.                      |
| `ResolvedMapPolygon`     | What an engine draws: closed `rings` (outer first), defaults applied, `strokeDash`, `features`.                 |
| `MapPointStyle`          | `{ color, radius, borderColor, borderWidth }`                                                                   |
| `MapClusterStyle`        | `{ radius, maxZoom, steps, borderColor, borderWidth, textColor, textSize }`                                     |
| `MapGestures`            | `{ pan, zoom, rotate, pitch }`                                                                                  |
| `MapUserLocation`        | `{ visible, color }`                                                                                            |
| `MapInsets`              | `{ top, right, bottom, left }`                                                                                  |
| `MapViewHandle`          | `{ locateUser(zoom?): Promise<'located' \| 'denied' \| 'unavailable'> }`                                        |

### Helpers

- **Resolving:** `resolveMapViewOptions`, `useMapViewOptions`, `resolveClustering`,
  `resolveGestures`, `resolvePointStyle`, `resolveUserLocation`, `resolveMarkerIcon(s)`,
  `validMarkers`, `isOnGlobe`, `resolvePolyline(s)`, `patternDash`, `polylineRuns`,
  `resolvePolygon(s)`, `closedRing`, `isCoordinateOnGlobe`.
- **Geometry:** `regionForZoom(camera, size)`, `zoomForRegion(region, size)`, `WORLD_SIZE`,
  `greatCirclePath(coordinates, maxStepDegrees?)`, `circlePath(center, radiusMeters, segments?)`.
- **Lines:** `routeLine`, `walkingLine`, `dashedLine`, `dottedLine`, `flightLine`, `trafficLine`,
  `circleLine`, `polygonLine`, `regionLine` ([guide](../guide/polylines#named-lines-and-outlines)).
- **Shapes:** `circleShape`, `polygonShape`, `regionShape`, `regionCorners` ([guide](../guide/polygons#shape-factories)).
- **Stable identities:** `useStructuralValue`, `useStableItems`, `useLatestCallback`,
  `structuralKey`, `sameItems`.
- **Defaults:** `DEFAULT_POINT_STYLE`, `DEFAULT_CLUSTER_STYLE`, `DEFAULT_GESTURES`,
  `DEFAULT_USER_LOCATION`, `NO_INSETS`, `DEFAULT_POLYLINE`, `DEFAULT_POLYGON`, `POLYLINE_DASHES`,
  `POLYLINE_PRESETS`, `TRAFFIC_COLORS`, `CIRCLE_SEGMENTS`.

## `@gugell/nitro-ui-maps-maplibre`

| Export                          | What it is                                                                          |
| ------------------------------- | ----------------------------------------------------------------------------------- |
| `createMapLibreEngine(options)` | The MapLibre Native engine; see [MapLibre Native](/engines/maplibre).               |
| `MapLibreEngine`                | `MapEngine<MapLibreViewProps>`                                                      |
| `MapLibreEngineOptions`         | `{ defaultStyle?, fallbackStyle?, fetchStyle?, onStyleError?, layers?, textFont? }` |
| `MapLibreViewProps`             | `{ mapStyle? }`                                                                     |
| `OSM_RASTER_STYLE`              | A raster style on OpenStreetMap's tiles.                                            |
| `MAPLIBRE_CAPABILITIES`         | What the engine draws.                                                              |

## `@gugell/nitro-ui-maps-apple-maps`

| Export                           | What it is                                                                  |
| -------------------------------- | --------------------------------------------------------------------------- |
| `createAppleMapsEngine(options)` | The Apple Maps (MapKit) engine, iOS; see [Apple Maps](/engines/apple-maps). |
| `AppleMapsEngine`                | `MapEngine<AppleMapsViewProps>`                                             |
| `AppleMapsEngineOptions`         | `{ mapType?, colorScheme?, showsPointsOfInterest?, showsTraffic? }`         |
| `AppleMapsViewProps`             | The same four, per view, over the engine's.                                 |
| `APPLE_MAPS_CAPABILITIES`        | What the engine draws.                                                      |
