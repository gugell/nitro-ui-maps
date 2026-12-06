# Migrating to 0.3

0.3 makes engines objects you pass to a view. The renames are mechanical.

## Engine factories

```diff
- import { maplibre } from '@gugell/nitro-ui-maps-maplibre'
- const engine = maplibre({ fallbackStyle })
+ import { createMapLibreEngine } from '@gugell/nitro-ui-maps-maplibre'
+ const engine = createMapLibreEngine({ fallbackStyle })
```

For engine authors:

```diff
- defineMapEngine({ id, capabilities, View })
+ createMapEngine({ id, name, capabilities, View })
```

`name` is optional and defaults to the id.

## Views

`createMapView(engine)` and `<MapProvider engine>` still work. You can now also pass the engine
straight to the view, with its props typed:

```diff
- const CityMap = createMapView(engine)
- <CityMap mapStyle={url} />
+ <MapView engine={engine} mapStyle={url} />
```

## `useMapEngine`

`useMapEngine()` used to read the provider's engine and throw without one. That job is now
`useProvidedMapEngine()`, which returns `null` without a provider.
`useMapEngine(engines, filter)` now picks the best of several engines; see
[Choosing an engine](/guide/engines#choosing-an-engine).

```diff
- const engine = useMapEngine()
+ const engine = useProvidedMapEngine()
```

## Selection without rebuilding markers

If your markers changed `icon` on selection, move that into `selectedIcon`, and drop the selection
from the markers' memo dependencies:

```diff
  const markers = useMemo(
-   () => places.map((p) => ({ id: p.id, coordinate: p.at, icon: p.id === selected ? 'big' : 'small' })),
-   [places, selected],
+   () => places.map((p) => ({ id: p.id, coordinate: p.at, icon: 'small', selectedIcon: 'big' })),
+   [places],
  )
```
