# Changelog

## 0.2.1

### Patch Changes

- [#2](https://github.com/gugell/nitro-ui-maps/pull/2) [`0ec81a2`](https://github.com/gugell/nitro-ui-maps/commit/0ec81a27b3b38f59389aa26e857e39d46a28a75f) Thanks [@gugell](https://github.com/gugell)! - Faster updates. Picking a marker now changes a layer filter and the one-marker source instead of
  re-sending every marker; marker features are serialized once per marker object; only sources whose
  data changed reach native, and native parses them off the main thread. Marker icons are drawn off
  the main thread and only when new or changed, and icons no longer in use are removed. Inline
  options (camera, gestures, clustering, …) and inline callbacks no longer rebuild the style or
  re-send props each render. The selected marker now stays counted in its cluster.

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
