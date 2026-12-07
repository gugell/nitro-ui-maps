# Polygons

A polygon is a filled area: a delivery zone, a park, a search radius, a district. Polygons draw
above the map and below every line and marker. A later polygon draws above an earlier one.

```ts
interface MapPolygon {
  id: string // what onPolygonPress reports
  coordinates: { latitude: number; longitude: number }[] // the outer ring, 3+ points, closed for you
  holes?: { latitude: number; longitude: number }[][] // rings cut out of the area
  fillColor?: ColorValue // default: the point colour
  fillOpacity?: number // 0 to 1, default 0.25
  strokeColor?: ColorValue // default: fillColor
  strokeWidth?: number // points, default 2; 0 for no outline
  strokePattern?: 'solid' | 'dashed' | 'dotted' | { dash: number[] } // as a line's
}
```

## Shape factories

The factories build the common shapes. Each takes an optional style last, holes included.

```tsx
import { circlePath, circleShape, polygonShape, regionShape } from '@gugell/nitro-ui-maps'

const zones = useMemo(
  () => [
    // Everything within 1.5 km of the kitchen, with a dashed edge.
    circleShape('delivery', kitchen, 1500, { fillColor: '#16A34A', strokePattern: 'dashed', strokeWidth: 3 }),
    // A park with its pond cut out.
    polygonShape('park', parkOutline, { fillColor: '#2563EB', fillOpacity: 0.3, holes: [circlePath(pond, 250)] }),
    // The rectangle of a MapRegion.
    regionShape('district', region, { fillColor: '#F59E0B', strokeWidth: 1 }),
  ],
  [kitchen, parkOutline, pond, region],
)

<MapView engine={engine} polygons={zones} onPolygonPress={(id) => openZone(id)} />
```

| Factory                                         | Draws                                    |
| ----------------------------------------------- | ---------------------------------------- |
| `polygonShape(id, coordinates, style?)`         | the area inside the ring                 |
| `circleShape(id, center, radiusMeters, style?)` | everything within the radius (64 points) |
| `regionShape(id, region, style?)`               | a `MapRegion`'s rectangle                |

For an outline without a fill, use the line factories: `circleLine`, `polygonLine` and `regionLine`
([Polylines](./polylines#named-lines-and-outlines)).

::: tip Memoize the array
Polygons are compared by identity, like markers and lines. A polygon object is resolved once.
:::

## Presses

`onPolygonPress` reports the top polygon under the finger. A tap in a hole is not a press on that
polygon. Markers and lines take a tap first, and a tap away from all of them reports `onMapPress`.

## What each engine draws

Engines list what their polygons can do in `capabilities.polygonFeatures`. The view warns once
about a feature a polygon uses that its engine lacks, and draws the polygon without it.

| Feature                    | MapLibre | Apple Maps              |
| -------------------------- | -------- | ----------------------- |
| fill and solid outline     | yes      | yes                     |
| `holes`                    | yes      | yes (interior polygons) |
| `strokePattern`            | yes      | yes                     |
| `press` (`onPolygonPress`) | yes      | yes                     |

See every shape on both engines in the [example app](./examples).
