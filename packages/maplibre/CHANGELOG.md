# Changelog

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
