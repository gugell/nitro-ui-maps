# @gugell/nitro-ui-maps-apple-maps

## 0.6.0

### Patch Changes

- Updated dependencies []:
  - @gugell/nitro-ui-maps@0.6.0

## 0.5.0

### Minor Changes

- [#11](https://github.com/gugell/nitro-ui-maps/pull/11) [`b82fbbe`](https://github.com/gugell/nitro-ui-maps/commit/b82fbbe841df2741bdf01ae4bd58b08a847d83df) Thanks [@gugell](https://github.com/gugell)! - Apple Maps clusters the way MapLibre does: the cluster style's `radius` and `maxZoom` now apply. At each whole zoom up to `maxZoom`, markers within `radius` points merge into one bubble at their centre, and above `maxZoom` every marker shows. A tap on a bubble centres it at the zoom where it splits, and the selected marker shows above its cluster while the cluster still counts it. MapKit no longer merges or hides markers by overlap.

### Patch Changes

- [#11](https://github.com/gugell/nitro-ui-maps/pull/11) [`b82fbbe`](https://github.com/gugell/nitro-ui-maps/commit/b82fbbe841df2741bdf01ae4bd58b08a847d83df) Thanks [@gugell](https://github.com/gugell)! - A pinch or a two-finger rotation no longer fires `onMapPress`.
- Updated dependencies []:
  - @gugell/nitro-ui-maps@0.5.0

## 0.4.0

### Minor Changes

- [#9](https://github.com/gugell/nitro-ui-maps/pull/9) [`b3d1068`](https://github.com/gugell/nitro-ui-maps/commit/b3d1068687c8067a29cdbdbb12e248b8a77a1e69) Thanks [@gugell](https://github.com/gugell)! - A new engine: Apple Maps (MapKit) on iOS, with no API key and no dependency. It draws every shared option (camera, markers with icons and SF Symbols, selection, clustering, gestures, the user's location) and polylines with every look, and reports taps on lines (`onPolylinePress`). Its views take Apple's map look: `mapType`, `colorScheme`, `showsPointsOfInterest` and `showsTraffic`. On Android the view is empty, so an app can install it next to an Android engine.

- [#9](https://github.com/gugell/nitro-ui-maps/pull/9) [`b3d1068`](https://github.com/gugell/nitro-ui-maps/commit/b3d1068687c8067a29cdbdbb12e248b8a77a1e69) Thanks [@gugell](https://github.com/gugell)! - Polygons: a `polygons` option on `MapView` for filled areas (delivery zones, parks, a search radius), with holes, fill opacity, an outline with its own width and pattern, and an `onPolygonPress` event. Shape factories build the common ones: `polygonShape`, `circleShape` (a radius in metres) and `regionShape`. Engines declare `capabilities.polygons` and `capabilities.polygonFeatures` (`holes`, `strokePattern`, `press`).

### Patch Changes

- Updated dependencies [[`b3d1068`](https://github.com/gugell/nitro-ui-maps/commit/b3d1068687c8067a29cdbdbb12e248b8a77a1e69), [`b3d1068`](https://github.com/gugell/nitro-ui-maps/commit/b3d1068687c8067a29cdbdbb12e248b8a77a1e69)]:
  - @gugell/nitro-ui-maps@0.4.0
