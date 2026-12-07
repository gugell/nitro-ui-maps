# Polylines

A polyline is a line through coordinates: a route, a walking path, a flight, a road coloured by
traffic. Lines are drawn above the map and below every marker; a later line draws above an earlier
one.

```ts
interface MapPolyline {
  id: string // what onPolylinePress reports
  coordinates: { latitude: number; longitude: number }[] // two or more
  color?: ColorValue // default: the point colour
  width?: number // points, default 4
  pattern?: 'solid' | 'dashed' | 'dotted' | { dash: number[] } // default solid
  border?: { color: ColorValue; width: number } // a solid casing, `width` points on each side
  segmentColors?: ColorValue[] // segmentColors[i] colours coordinates[i] → coordinates[i + 1]
  geodesic?: boolean // follow the great circle
  cap?: 'round' | 'butt' | 'square' // default round; dotted lines are always round
  join?: 'round' | 'miter' | 'bevel' // default round
}
```

```tsx
const lines = useMemo<MapPolyline[]>(
  () => [
    // A route with an outline.
    { id: 'route', coordinates: route, color: '#1777F2', width: 6, border: { color: '#FFFFFF', width: 2 } },
    // The walk from the stop: dotted.
    { id: 'walk', coordinates: walk, color: '#6B7280', pattern: 'dotted' },
    // Traffic: one colour per segment.
    { id: 'traffic', coordinates: road, width: 5, segmentColors: ['#16A34A', '#16A34A', '#F59E0B', '#DC2626'] },
    // A flight.
    { id: 'flight', coordinates: [vienna, newYork], geodesic: true, pattern: 'dashed' },
  ],
  [route, walk, road],
)

<MapView engine={engine} polylines={lines} onPolylinePress={(id) => pickRoute(id)} />
```

::: tip Memoize the array
Polylines are compared by identity, like markers. A line object is resolved once, so a list that
keeps its objects only re-sends what changed.
:::

## Patterns

A dash lists on and off lengths, starting with on, **in multiples of the line width**, so a pattern
keeps its look at any width. `dashed` is `[2, 2.5]` and `dotted` is `[0, 2]`: with round caps a
dash of no length is a round dot (`POLYLINE_DASHES`). A list with an odd count repeats, as in SVG.

## What each engine draws

Engines list what their lines can do in `capabilities.polylineFeatures`; the view warns once about
a feature a line uses that its engine lacks, and draws the line without it.

| Feature                     | MapLibre                            | Apple Maps                 |
| --------------------------- | ----------------------------------- | -------------------------- |
| `pattern`                   | yes                                 | yes                        |
| `border`                    | yes                                 | yes                        |
| `segmentColors`             | yes                                 | yes                        |
| `geodesic`                  | yes (points along the great circle) | yes (`MKGeodesicPolyline`) |
| `press` (`onPolylinePress`) | not yet                             | yes                        |

To prefer an engine that reports taps on lines: `useMapEngine(engines, { polylineFeatures: ['press'] })`.
