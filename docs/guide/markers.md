# Markers and icons

```ts
interface MapMarker {
  id: string
  coordinate: { latitude: number; longitude: number }
  icon?: string // names one of the view's markerIcons
  selectedIcon?: string // the icon it wears while selected
  properties?: Record<string, string | number | boolean>
}
```

Markers are drawn by the engine as data, not as views (MapLibre draws them as GeoJSON points in
style layers). Thousands of them cost one source update. A marker whose coordinate is off the globe
is dropped.

::: tip Memoize the array
Markers are compared by identity, because a list can be large. Build the array in `useMemo`, so the
engine re-sends markers only when they really change.
:::

## Icons

Icons are declared once on the view, then named by markers:

```tsx
const icons: MapMarkerIcon[] = [
  {
    name: 'bar',
    shape: 'circle', // or 'roundedSquare'
    size: 24, // points, border included
    fillColor: '#7C3AED',
    borderColor: '#FFFFFF', // default white
    borderWidth: 2, // default 2
    glyph: { sfSymbol: 'wineglass', androidDrawable: 'ic_bar' },
    glyphColor: '#FFFFFF', // default white
  },
]

<MapView engine={engine} markers={markers} markerIcons={icons} />
```

The engine renders each icon natively, once, and reuses it for every marker that names it.

### Glyphs

A glyph is drawn in the middle of the icon, per platform:

- `sfSymbol`: an SF Symbol name, used on iOS.
- `androidDrawable`: the name of a drawable in the app's own resources (`R.drawable.<name>`), used on
  Android.

A platform without a glyph of its kind draws the shape alone. `engine.capabilities.glyphs` lists the
kinds an engine draws.

## Markers without an icon

These are drawn as a dot with a ring, styled by `pointStyle`:

```tsx
<MapView engine={engine} markers={markers} pointStyle={{ color: '#0EA5E9', radius: 6 }} />
```

Defaults: `color` `#7C3AED`, `radius` 8, `borderColor` white, `borderWidth` 3.

## Properties

`properties` carry extra data to the engine's own styling. With MapLibre, a layer override can colour
points by category: `['get', 'category']`. See [MapLibre layers](/engines/maplibre#layer-overrides).

## Taps

```tsx
<MapView engine={engine} onMarkerPress={(id) => select(id)} onMapPress={(coordinate) => select(null)} />
```

A tap on a cluster isn't a marker press: the map zooms to where the cluster splits.
