# Getting started

nitro-ui-maps is two kinds of package:

- **`@gugell/nitro-ui-maps`**, the core. It holds `MapView`, the option types and the engine
  contract, and draws nothing by itself. It is pure TypeScript.
- **An engine**, such as `@gugell/nitro-ui-maps-maplibre`. It holds the native view that draws the map.

## Install

```bash
pnpm add @gugell/nitro-ui-maps @gugell/nitro-ui-maps-maplibre   # or npm install / bun add
```

Then let NitroUI pick up the engine's native module:

```bash
bun run nitro-ui prepare
```

`nitro-ui prepare` finds the module through its `nitro.json`. If the module is installed through a
symlink (a monorepo link), list it in the app's `app.json`:
`"modules": ["node_modules/@gugell/nitro-ui-maps-maplibre"]`.

Peer dependencies: `react` 19.3 or later, and `nitro-ui-renderer` 0.3 or 0.4.

## Your first map

```tsx
import { MapView } from '@gugell/nitro-ui-maps'
import { createMapLibreEngine } from '@gugell/nitro-ui-maps-maplibre'

// Module scope: one engine for the app's life.
const engine = createMapLibreEngine()

export function CityMap() {
  return (
    <MapView
      engine={engine}
      layout={{ flex: 1 }}
      camera={{ latitude: 48.2082, longitude: 16.3738, zoom: 12 }}
      clustering
    />
  )
}
```

That draws OpenStreetMap's raster tiles, with no key needed. For production, pass a vector style
from a tile provider; see [MapLibre styles](/engines/maplibre#styles).

## Add markers

```tsx
const icons = [{ name: 'bar', shape: 'circle', size: 24, fillColor: '#7C3AED' }] as const

function BarsMap({ bars }: { bars: readonly Bar[] }) {
  const [camera, setCamera] = useState(START)
  const [selected, setSelected] = useState<string | null>(null)
  const markers = useMemo(() => bars.map((bar) => ({ id: bar.id, coordinate: bar.location, icon: 'bar' })), [bars])
  return (
    <MapView
      engine={engine}
      layout={{ flex: 1 }}
      camera={camera}
      onCameraChange={setCamera}
      markers={markers}
      markerIcons={icons}
      selectedMarkerId={selected}
      onMarkerPress={setSelected}
      onMapPress={() => setSelected(null)}
      clustering
    />
  )
}
```

Next:

- [How it fits together](/guide/concepts) explains the parts.
- [Engines](/guide/engines) covers the three ways to hand a view its engine.
