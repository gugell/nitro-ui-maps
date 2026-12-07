# Engines

An engine is what draws the map: a native view behind the shared options. You get one from an
engine package's factory:

```ts
import { createMapLibreEngine } from '@gugell/nitro-ui-maps-maplibre'

export const engine = createMapLibreEngine({
  onStyleError: (error) => console.warn(error.message),
})
```

```ts
engine.id // 'maplibre'
engine.name // 'MapLibre Native'
engine.capabilities // { clustering: true, rotation: true, pitch: true, userLocation: true, glyphs: [...], polylines: true, polylineFeatures: [...], polygons: true, polygonFeatures: [...] }
```

::: warning Create engines at module scope
Each call to a factory makes a new view component. An engine created during a render is a new
component on every render, so the map remounts and reloads its style.
:::

## Handing a view its engine

### Pass it to the view

```tsx
<MapView engine={engine} mapStyle={styleUrl} markers={markers} clustering />
```

The view's props are the shared options plus **that engine's own props**, checked by TypeScript.
`mapStyle` exists because `engine` is a MapLibre engine. With another engine, `mapStyle` is a type
error.

### Provide it to a tree

```tsx
<MapProvider engine={engine}>
  <App />
</MapProvider>

// anywhere below:
<MapView markers={markers} />
```

Screens then never import the engine. A provided view can't take engine props, because the type of
the engine isn't known where the view is written. For the same reason, `MapProvider` only accepts an
engine whose own props are all optional. An engine with a required prop must be passed to the view.

A `MapView` with no `engine` prop and no provider above it throws, and the error says so.

### Bind a component to it

```tsx
const CityMap = createMapView(engine) // module scope

<CityMap mapStyle={styleUrl} markers={markers} />
```

`createMapView` returns a component that always draws with that engine and takes its props. It
suits an app that draws every map with one engine and wants a named component.

| Way                         | Engine props typed | Screens import the engine      | Best for                        |
| --------------------------- | ------------------ | ------------------------------ | ------------------------------- |
| `<MapView engine>`          | yes                | yes                            | most apps                       |
| `<MapProvider>` + `MapView` | no                 | no                             | screens that share one setup    |
| `createMapView(engine)`     | yes                | no (they import the component) | a single app-wide map component |

## Capabilities

| Capability         | Meaning                                                                                                                          |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| `clustering`       | Draws `clustering` bubbles. Without it, markers show unclustered.                                                                |
| `rotation`         | Honours `gestures.rotate` and `camera.heading`. Without it, the map stays north up.                                              |
| `pitch`            | Honours `gestures.pitch`.                                                                                                        |
| `userLocation`     | Draws the location dot and implements `locateUser()`.                                                                            |
| `glyphs`           | The glyph kinds its marker icons draw: `'sfSymbol'` (iOS), `'androidDrawable'` (Android).                                        |
| `polylines`        | Draws `polylines`, as plain solid lines at least.                                                                                |
| `polylineFeatures` | What its lines draw beyond that: `'pattern'`, `'border'`, `'segmentColors'`, `'geodesic'`, `'press'` ([Polylines](./polylines)). |
| `polygons`         | Draws `polygons`, as filled outer rings with a solid outline at least.                                                           |
| `polygonFeatures`  | What its polygons draw beyond that: `'holes'`, `'strokePattern'`, `'press'` ([Polygons](./polygons)).                            |

An option the engine can't draw is ignored. The view logs one `console.warn` per engine and
message, such as `[nitro-ui-maps] maplibre: pitch is not supported`. To adapt instead, read the
capabilities:

```tsx
<MapView engine={engine} gestures={{ pitch: engine.capabilities.pitch }} />
```

## Choosing an engine

With more than one engine (say, Apple Maps on iOS and MapLibre elsewhere), pick by what a screen
needs:

```ts
import { getMapEngine } from '@gugell/nitro-ui-maps'

const engine = getMapEngine([appleMaps, mapLibre], { needs: ['clustering'], glyphs: ['sfSymbol'] })
```

In a component, `useMapEngine` does the same and keeps the result across renders, so inline arrays
are fine:

```tsx
const engine = useMapEngine([appleMaps, mapLibre], { needs: ['clustering'] })
```

How the pick works:

- **It ranks; it never filters.** Each engine scores one point per need it has and per glyph kind it
  draws. The highest score wins.
- **Order is your preference.** On a tie, the earlier engine wins.
- **Always an engine.** The result is `undefined` only for an empty list. When no engine has
  everything, you still get the closest one, so check its `capabilities` for what's missing.

The result keeps the list's type, so `<MapView engine={picked}>` still types the engine's props.
