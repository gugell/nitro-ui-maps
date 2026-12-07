---
'@gugell/nitro-ui-maps-maplibre': minor
---

MapLibre reports presses on lines and shapes: `onPolylinePress` and `onPolygonPress` fire for the top line or polygon under the finger (markers first), on iOS and Android. A line or shape takes a tap only while its callback is set, so otherwise the tap reaches `onMapPress` as before.
