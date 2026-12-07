# Example app

The repository's `example/` app shows each use case on every engine the platform has. Pick a demo
and an engine at the top. The card at the bottom says what the demo shows and the last event the map
reported, so a press on a line, a shape or a marker shows there.

```bash
cd example
bun install
bun run packages # packs ../packages into vendor/ and installs them, as npm would ship them
bun run start    # the dev server; press i or a to build and open the app
```

After a change to a package, run `bun run packages` again and reload the app. Rebuild it after a
native change.

## The demos on iOS

| Demo                                                                       | Apple Maps                                                         | MapLibre                                                               |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------ | ---------------------------------------------------------------------- |
| **Markers**: 134 markers, clustered                                        | ![Markers on Apple Maps](/examples/apple-markers.jpg)              | ![Markers on MapLibre](/examples/maplibre-markers.jpg)                 |
| **Directions**: `routeLine` and `walkingLine`                              | ![Directions on Apple Maps](/examples/apple-directions.jpg)        | ![Directions on MapLibre](/examples/maplibre-directions.jpg)           |
| **Traffic**: `trafficLine` round the Ring                                  | ![Traffic on Apple Maps](/examples/apple-traffic.jpg)              | ![Traffic on MapLibre](/examples/maplibre-traffic.jpg)                 |
| **Flights**: `flightLine` along the great circle                           | ![Flights on Apple Maps](/examples/apple-flights.jpg)              | ![Flights on MapLibre](/examples/maplibre-flights.jpg)                 |
| **Zones**: `circleShape`, `polygonShape` with a hole, `regionShape`        | ![Zones on Apple Maps](/examples/apple-zones.jpg)                  | ![Zones on MapLibre](/examples/maplibre-zones.jpg)                     |
| **A pressed shape**: `onPolygonPress`                                      | ![A pressed park on Apple Maps](/examples/apple-zones-pressed.jpg) | ![A pressed park on MapLibre](/examples/maplibre-zones-pressed.jpg)    |
| **Outlines**: `circleLine`, `polygonLine`, `regionLine`, dashed and dotted | ![Outlines on Apple Maps](/examples/apple-outlines.jpg)            | ![A pressed line on MapLibre](/examples/maplibre-outlines-pressed.jpg) |

Apple Maps doesn't zoom out to the whole world on a phone, so its flights start from Europe.
