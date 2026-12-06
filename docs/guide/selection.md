# Selection

```tsx
<MapView
  engine={engine}
  markers={markers}
  markerIcons={icons}
  selectedMarkerId={selectedId}
  onMarkerPress={setSelectedId}
/>
```

The selected marker is drawn above the others. It stays visible even when it falls inside a cluster,
and the cluster still counts it.

## A different look when selected

Give the marker a `selectedIcon`:

```tsx
const icons = [
  { name: 'bar', shape: 'circle', size: 24, fillColor: '#7C3AED' },
  { name: 'bar-selected', shape: 'circle', size: 34, fillColor: '#7C3AED', borderWidth: 3 },
]

const markers = useMemo(
  () => bars.map((bar) => ({ id: bar.id, coordinate: bar.location, icon: 'bar', selectedIcon: 'bar-selected' })),
  [bars], // not the selection
)
```

::: warning Keep the selection out of the markers
Don't build markers from the selection (`icon: bar.id === selectedId ? 'big' : 'small'`). A marker
list that changes on every pick makes the engine re-send every marker. With `selectedMarkerId` and
`selectedIcon`, a pick only changes a filter and a one-marker source.
:::
