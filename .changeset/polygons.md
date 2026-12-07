---
'@gugell/nitro-ui-maps': minor
'@gugell/nitro-ui-maps-maplibre': minor
'@gugell/nitro-ui-maps-apple-maps': minor
---

Polygons: a `polygons` option on `MapView` for filled areas (delivery zones, parks, a search radius), with holes, fill opacity, an outline with its own width and pattern, and an `onPolygonPress` event. Shape factories build the common ones: `polygonShape`, `circleShape` (a radius in metres) and `regionShape`. Engines declare `capabilities.polygons` and `capabilities.polygonFeatures` (`holes`, `strokePattern`, `press`).
