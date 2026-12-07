---
'@gugell/nitro-ui-maps-google-maps': minor
---

A new engine: Google Maps on Android (the Maps SDK for Android, with android-maps-utils for clustering), with your API key in the app's manifest. It draws every shared option (camera, markers with icons and drawable glyphs, selection, clustering in the app's cluster style, gestures, insets, the user's location), polylines with every look and polygons with holes, fill opacity and outline patterns, and reports taps on markers, lines, polygons and the map. Its views take Google's map look: `mapType` (`standard`, `satellite`, `hybrid`, `terrain`), `mapId`, `mapStyle`, `showsTraffic` and `showsBuildings`. On iOS the view is an empty placeholder for now, and its capabilities say so.
