# Changelog

## 0.2.0

- The package is now the engine-neutral core: `MapView`, `MapProvider`, `createMapView(engine)`,
  `defineMapEngine` and the shared option types. The MapLibre Native view moved to
  `@gugell/nitro-ui-maps-maplibre`.
- Options in plain terms instead of MapLibre paint: `pointStyle`, `clustering` (`true` or steps,
  colours and sizes), `gestures`, `userLocation`, `attribution`. Defaults live in the core, so every
  engine draws the same map.
- Marker icons (`markerIcons`, was `markerImages`) take a per-platform `glyph`
  (`{ sfSymbol, androidDrawable }`), and markers name them with `icon` (was `image`).
- Engines declare capabilities; the view warns once about an option its engine ignores.

## 0.1.0

- `MapView` on MapLibre Native (iOS 6.26.0, Android 13.2.0 OpenGL).
