---
'@gugell/nitro-ui-maps-google-maps': minor
---

A new engine: Google Maps on Android and iOS (the Maps SDK for Android with android-maps-utils, and the Maps SDK for iOS 11.2), with your API key in the app's manifest and `Info.plist`. It draws every shared option (camera, markers with icons and glyphs, selection, clustering in the app's cluster style, gestures, insets, the user's location), polylines with every look and polygons with holes, fill opacity and outline patterns, and reports taps on markers, lines, polygons and the map. Its clusters come from the same grouping as MapLibre and Apple Maps, so the same markers draw the same clusters on every engine. Its views take Google's map look: `mapType` (`standard`, `satellite`, `hybrid`, `terrain`), `mapId`, `mapStyle`, `showsTraffic` and `showsBuildings`.
