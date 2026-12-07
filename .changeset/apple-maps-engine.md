---
'@gugell/nitro-ui-maps-apple-maps': minor
---

A new engine: Apple Maps (MapKit) on iOS, with no API key and no dependency. It draws every shared option (camera, markers with icons and SF Symbols, selection, clustering, gestures, the user's location) and polylines with every look, and reports taps on lines (`onPolylinePress`). Its views take Apple's map look: `mapType`, `colorScheme`, `showsPointsOfInterest` and `showsTraffic`. On Android the view is empty, so an app can install it next to an Android engine.
