---
'@gugell/nitro-ui-maps': minor
'@gugell/nitro-ui-maps-maplibre': minor
---

Polylines: a `polylines` option on `MapView` (routes, walking paths, flights, traffic), with patterns (`solid`, `dashed`, `dotted`, your own dash in line widths), a border, a colour per segment, geodesic lines, caps and joins, and an `onPolylinePress` event. Engines declare what their lines draw in `capabilities.polylines` and `capabilities.polylineFeatures`, and the view warns once about a feature its engine lacks. MapLibre draws every look; it doesn't report taps on lines yet.

Named factories build the common lines from presets: `routeLine`, `walkingLine`, `dashedLine`, `dottedLine`, `flightLine`, `trafficLine` (a traffic level per stretch, `TRAFFIC_COLORS`), and the outlines `circleLine` (a radius in metres), `polygonLine` and `regionLine`.

An engine that spells out a full `MapEngineCapabilities` object now lists `polylines` and `polylineFeatures` too.
