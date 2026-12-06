---
'@gugell/nitro-ui-maps': minor
'@gugell/nitro-ui-maps-maplibre': minor
---

Engines are objects you create and pass to a view, the way a camera library passes a device.

- `createMapLibreEngine(options)` replaces `maplibre(options)`; `createMapEngine(definition)` replaces `defineMapEngine`.
- `<MapView engine={engine} />` draws with that engine and types its own props (MapLibre's `mapStyle`, `layers`, …). `<MapProvider engine>` and `createMapView(engine)` still work.
- `getMapEngine(engines, { needs, glyphs })` and `useMapEngine(engines, filter)` pick the engine that best fits what a screen needs. They rank the engines and never drop one, so a list always yields an engine.
- `MapMarker.selectedIcon`: the icon a selected marker draws. Markers no longer have to change when the selection does, so a pick redraws only the selected marker.
- No casts between engine types: an engine with its own props fits wherever a `MapEngine` goes.
