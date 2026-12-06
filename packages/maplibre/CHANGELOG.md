# Changelog

## 0.2.0

- First release as the MapLibre Native engine of `@gugell/nitro-ui-maps` (the native view of 0.1.0,
  moved here): `maplibre(options)` makes the engine; views take `mapStyle`.
- Engine options: `defaultStyle`, `fallbackStyle`, `fetchStyle`, `onStyleError`, `textFont`, and
  `layers` to merge MapLibre paint and layout over the built marker layers.
- Android draws marker glyphs from the app's drawables (`glyph.androidDrawable`), tinted.
- The native module is `NitroMapLibre` (host view `NitroMapLibreView`), so other engines can be
  installed next to it.
- Peers: `nitro-ui-renderer` 0.3 or 0.4.
