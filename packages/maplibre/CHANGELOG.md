# Changelog

## 0.6.0

### Patch Changes

- Updated dependencies []:
  - @gugell/nitro-ui-maps@0.6.0

## 0.5.0

### Patch Changes

- Updated dependencies []:
  - @gugell/nitro-ui-maps@0.5.0

## 0.4.0

### Minor Changes

- [#9](https://github.com/gugell/nitro-ui-maps/pull/9) [`b3d1068`](https://github.com/gugell/nitro-ui-maps/commit/b3d1068687c8067a29cdbdbb12e248b8a77a1e69) Thanks [@gugell](https://github.com/gugell)! - MapLibre reports presses on lines and shapes: `onPolylinePress` and `onPolygonPress` fire for the top line or polygon under the finger (markers first), on iOS and Android. A line or shape takes a tap only while its callback is set, so otherwise the tap reaches `onMapPress` as before.

- [#9](https://github.com/gugell/nitro-ui-maps/pull/9) [`b3d1068`](https://github.com/gugell/nitro-ui-maps/commit/b3d1068687c8067a29cdbdbb12e248b8a77a1e69) Thanks [@gugell](https://github.com/gugell)! - Polygons: a `polygons` option on `MapView` for filled areas (delivery zones, parks, a search radius), with holes, fill opacity, an outline with its own width and pattern, and an `onPolygonPress` event. Shape factories build the common ones: `polygonShape`, `circleShape` (a radius in metres) and `regionShape`. Engines declare `capabilities.polygons` and `capabilities.polygonFeatures` (`holes`, `strokePattern`, `press`).

- [#9](https://github.com/gugell/nitro-ui-maps/pull/9) [`b3d1068`](https://github.com/gugell/nitro-ui-maps/commit/b3d1068687c8067a29cdbdbb12e248b8a77a1e69) Thanks [@gugell](https://github.com/gugell)! - Polylines: a `polylines` option on `MapView` (routes, walking paths, flights, traffic), with patterns (`solid`, `dashed`, `dotted`, your own dash in line widths), a border, a colour per segment, geodesic lines, caps and joins, and an `onPolylinePress` event. Engines declare what their lines draw in `capabilities.polylines` and `capabilities.polylineFeatures`, and the view warns once about a feature its engine lacks. MapLibre draws every look; it doesn't report taps on lines yet.
  
  Named factories build the common lines from presets: `routeLine`, `walkingLine`, `dashedLine`, `dottedLine`, `flightLine`, `trafficLine` (a traffic level per stretch, `TRAFFIC_COLORS`), and the outlines `circleLine` (a radius in metres), `polygonLine` and `regionLine`.
  
  An engine that spells out a full `MapEngineCapabilities` object now lists `polylines` and `polylineFeatures` too.

### Patch Changes

- Updated dependencies [[`b3d1068`](https://github.com/gugell/nitro-ui-maps/commit/b3d1068687c8067a29cdbdbb12e248b8a77a1e69), [`b3d1068`](https://github.com/gugell/nitro-ui-maps/commit/b3d1068687c8067a29cdbdbb12e248b8a77a1e69)]:
  - @gugell/nitro-ui-maps@0.4.0

## 0.3.0

### Minor Changes

- [#7](https://github.com/gugell/nitro-ui-maps/pull/7) [`70d2a07`](https://github.com/gugell/nitro-ui-maps/commit/70d2a0750e457622e330f49523bcbd120a533058) Thanks [@gugell](https://github.com/gugell)! - Engines are objects you create and pass to a view, the way a camera library passes a device.
  
  - `createMapLibreEngine(options)` replaces `maplibre(options)`; `createMapEngine(definition)` replaces `defineMapEngine`.
  - `<MapView engine={engine} />` draws with that engine and types its own props (MapLibre's `mapStyle`, `layers`, …). `<MapProvider engine>` and `createMapView(engine)` still work.
  - `getMapEngine(engines, { needs, glyphs })` and `useMapEngine(engines, filter)` pick the engine that best fits what a screen needs. They rank the engines and never drop one, so a list always yields an engine.
  - `MapMarker.selectedIcon`: the icon a selected marker draws. Markers no longer have to change when the selection does, so a pick redraws only the selected marker.
  - No casts between engine types: an engine with its own props fits wherever a `MapEngine` goes.

### Patch Changes

- [#5](https://github.com/gugell/nitro-ui-maps/pull/5) [`c54a0c4`](https://github.com/gugell/nitro-ui-maps/commit/c54a0c4d91581371ac2f9bb1d012ccd55649e96b) Thanks [@gugell](https://github.com/gugell)! - Published on npm (with provenance) instead of GitHub Packages: install with no registry setup or token.
- Updated dependencies [[`70d2a07`](https://github.com/gugell/nitro-ui-maps/commit/70d2a0750e457622e330f49523bcbd120a533058), [`c54a0c4`](https://github.com/gugell/nitro-ui-maps/commit/c54a0c4d91581371ac2f9bb1d012ccd55649e96b)]:
  - @gugell/nitro-ui-maps@0.3.0

## 0.2.1

### Patch Changes

- [#2](https://github.com/gugell/nitro-ui-maps/pull/2) [`0ec81a2`](https://github.com/gugell/nitro-ui-maps/commit/0ec81a27b3b38f59389aa26e857e39d46a28a75f) Thanks [@gugell](https://github.com/gugell)! - Faster updates. Picking a marker now changes a layer filter and the one-marker source instead of
  re-sending every marker; marker features are serialized once per marker object; only sources whose
  data changed reach native, and native parses them off the main thread. Marker icons are drawn off
  the main thread and only when new or changed, and icons no longer in use are removed. Inline
  options (camera, gestures, clustering, …) and inline callbacks no longer rebuild the style or
  re-send props each render. The selected marker now stays counted in its cluster.
- Updated dependencies [[`0ec81a2`](https://github.com/gugell/nitro-ui-maps/commit/0ec81a27b3b38f59389aa26e857e39d46a28a75f)]:
  - @gugell/nitro-ui-maps@0.2.1

## 0.2.0

- First release as the MapLibre Native engine of `@gugell/nitro-ui-maps` (the native view of 0.1.0,
  moved here): `maplibre(options)` makes the engine; views take `mapStyle`.
- Engine options: `defaultStyle`, `fallbackStyle`, `fetchStyle`, `onStyleError`, `textFont`, and
  `layers` to merge MapLibre paint and layout over the built marker layers.
- Android draws marker glyphs from the app's drawables (`glyph.androidDrawable`), tinted.
- The native module is `NitroMapLibre` (host view `NitroMapLibreView`), so other engines can be
  installed next to it.
- Peers: `nitro-ui-renderer` 0.3 or 0.4.
