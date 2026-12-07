# @gugell/nitro-ui-maps-apple-maps

## 0.4.0

### Minor Changes

- [#9](https://github.com/gugell/nitro-ui-maps/pull/9) [`b3d1068`](https://github.com/gugell/nitro-ui-maps/commit/b3d1068687c8067a29cdbdbb12e248b8a77a1e69) Thanks [@gugell](https://github.com/gugell)! - A new engine: Apple Maps (MapKit) on iOS, with no API key and no dependency. It draws every shared option (camera, markers with icons and SF Symbols, selection, clustering, gestures, the user's location) and polylines with every look, and reports taps on lines (`onPolylinePress`). Its views take Apple's map look: `mapType`, `colorScheme`, `showsPointsOfInterest` and `showsTraffic`. On Android the view is empty, so an app can install it next to an Android engine.

- [#9](https://github.com/gugell/nitro-ui-maps/pull/9) [`b3d1068`](https://github.com/gugell/nitro-ui-maps/commit/b3d1068687c8067a29cdbdbb12e248b8a77a1e69) Thanks [@gugell](https://github.com/gugell)! - Polygons: a `polygons` option on `MapView` for filled areas (delivery zones, parks, a search radius), with holes, fill opacity, an outline with its own width and pattern, and an `onPolygonPress` event. Shape factories build the common ones: `polygonShape`, `circleShape` (a radius in metres) and `regionShape`. Engines declare `capabilities.polygons` and `capabilities.polygonFeatures` (`holes`, `strokePattern`, `press`).

### Patch Changes

- Updated dependencies [[`b3d1068`](https://github.com/gugell/nitro-ui-maps/commit/b3d1068687c8067a29cdbdbb12e248b8a77a1e69), [`b3d1068`](https://github.com/gugell/nitro-ui-maps/commit/b3d1068687c8067a29cdbdbb12e248b8a77a1e69)]:
  - @gugell/nitro-ui-maps@0.4.0
