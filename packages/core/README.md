# @gugell/nitro-ui-maps

The engine-neutral core of [nitro-ui-maps](../../README.md): one map API for NitroUI apps. It
draws nothing by itself; install an engine too (`@gugell/nitro-ui-maps-maplibre`).

## Install

```bash
pnpm add @gugell/nitro-ui-maps @gugell/nitro-ui-maps-maplibre   # or bun add / npm install
```

Peers: `react` 19.3+, `nitro-ui-renderer` 0.3 or 0.4.

## Pick the engine

```tsx
import { MapProvider, MapView, createMapView } from '@gugell/nitro-ui-maps'
import { maplibre } from '@gugell/nitro-ui-maps-maplibre'

const engine = maplibre()                 // module scope: one engine, one view component

// App-wide: screens use MapView and never import the engine.
<MapProvider engine={engine}><Screens /></MapProvider>

// Bound: the view also takes the engine's own props, typed.
const CityMap = createMapView(engine)
<CityMap mapStyle="https://tiles.example/style.json" />
```

## MapView options

All optional. Unset options take the core's defaults, the same on every engine.

| Option                                        | What it does                                                                                                                                                                                                                                                          |
| --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `camera`                                      | Controlled: `{ latitude, longitude, zoom, heading? }`. `zoom` is the vector-map zoom (a 512-point world at zoom 0). Feed `onCameraChange` back; a camera within a point of where the map is doesn't move it. Memoize it.                                              |
| `onCameraChange(camera, userInitiated)`       | The camera settled, after a gesture or a move.                                                                                                                                                                                                                        |
| `markers`                                     | `{ id, coordinate, icon?, properties? }`. Markers off the globe are dropped.                                                                                                                                                                                          |
| `selectedMarkerId`                            | Drawn above the rest, also when it sits in a cluster (the cluster still counts it). Picking a marker changes no marker data, only a filter and a one-marker source.                                                                                                   |
| `markerIcons`                                 | `{ name, shape: 'circle' \| 'roundedSquare', size, fillColor, borderColor?, borderWidth?, glyph?, glyphColor? }`. A marker's `icon` names one. `glyph` is per platform: `{ sfSymbol?: 'wineglass', androidDrawable?: 'ic_bar' }` (a drawable in the app's resources). |
| `pointStyle`                                  | Markers without an icon: `{ color, radius, borderColor, borderWidth }`.                                                                                                                                                                                               |
| `clustering`                                  | `true` for the defaults, or `{ radius, maxZoom, steps: [{ minCount, diameter, color }], borderColor, borderWidth, textColor, textSize }`. A cluster tap zooms to where it splits.                                                                                     |
| `gestures`                                    | `{ pan, zoom, rotate, pitch }`; pitch is off by default.                                                                                                                                                                                                              |
| `userLocation`                                | `true`, or `{ visible?, color? }`. Never asks for permission by itself.                                                                                                                                                                                               |
| `insets`                                      | Room taken by views over the map; the camera centres in the rest.                                                                                                                                                                                                     |
| `attribution`                                 | The engine's credit and logo; on by default.                                                                                                                                                                                                                          |
| `onMarkerPress(id)`, `onMapPress(coordinate)` | Single taps.                                                                                                                                                                                                                                                          |

The ref (`MapViewHandle`) has `locateUser(zoom?)`: asks for when-in-use permission the first time,
shows the user and centres on them; resolves `'located'`, `'denied'` or `'unavailable'`.

Pass stable arrays and objects (memoize them): the view resolves each option only when it changes,
and engines redo native work only for what changed.

## For engine authors

- `defineMapEngine({ id, capabilities, View })` checks the id (kebab-case), fills undeclared
  capabilities as off and freezes the engine.
- `View` receives `MapEngineViewProps<YourProps>`: the resolved options (`ResolvedMapViewOptions`),
  layout props, the ref and your engine's props.
- `resolveMapViewOptions`, the `resolve*` pieces, `useMapViewOptions` and `unsupportedOptions` are
  exported for engines and tests.
- `regionForZoom` / `zoomForRegion` convert a camera to a centre and span and back.

## License

MIT
