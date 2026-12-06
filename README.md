# nitro-ui-maps

One map API for [NitroUI](https://github.com/margelo) apps, with the engine as a choice you make
once. Screens describe the map (camera, markers, clusters, gestures, the user's location); an engine
package draws it natively.

| Package                                               | What it is                                                                                                    |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| [`@gugell/nitro-ui-maps`](packages/core)              | The core: `MapView`, `MapProvider`, `createMapView`, `defineMapEngine` and the option types. Pure TypeScript. |
| [`@gugell/nitro-ui-maps-maplibre`](packages/maplibre) | The MapLibre Native engine (iOS and Android), any MapLibre style.                                             |

More engines (Apple Maps, Google Maps) are packages implementing the same contract.

## How it fits together

```
screen ── MapView (options) ──▶ core: resolve defaults, check capabilities
                                  │
                                  ▼
                          engine.View (resolved options + engine props)
                                  │
                                  ▼
                        native map (MapLibre Native, …)
```

- **Options, not paint.** Screens pass engine-neutral options (`clustering: true`, `pointStyle`,
  `gestures`). The core fills every default in one place (`resolveMapViewOptions`), so engines
  never apply their own and the map looks the same on each.
- **Engines are values.** An engine package exports a factory (`maplibre(options)`) that returns
  an engine made by `defineMapEngine`: an id, its capabilities and its view. Configure it once,
  keep it at module scope.
- **Two ways to pick one.** `<MapProvider engine={…}>` at the root, so screens use the plain
  `MapView`; or `createMapView(engine)`, a view that also takes that engine's own props, typed
  (a MapLibre `mapStyle`).
- **Capabilities.** Each engine says what it draws (clustering, rotation, pitch, the user's
  location, glyph kinds). The view warns once about an option the engine would ignore, and an app
  can read `engine.capabilities` to adapt.
- **Escape hatches stay with the engine.** What the shared options can't say (MapLibre paint
  expressions, fonts) is an option of that engine's factory, never an untyped bag on the view.

## Quick start

```tsx
import { MapProvider, MapView } from '@gugell/nitro-ui-maps'
import { maplibre } from '@gugell/nitro-ui-maps-maplibre'

const engine = maplibre()

export function App() {
  return (
    <MapProvider engine={engine}>
      <MapView layout={{ flex: 1 }} camera={{ latitude: 48.2082, longitude: 16.3738, zoom: 12 }} clustering />
    </MapProvider>
  )
}
```

Install, permissions and every option: [core](packages/core/README.md),
[maplibre](packages/maplibre/README.md).

## Writing an engine

An engine is a package with a native view and a factory:

```ts
import { defineMapEngine, type MapEngine } from '@gugell/nitro-ui-maps'

export function appleMaps(options: AppleMapsOptions = {}): MapEngine<AppleMapsViewProps> {
  return defineMapEngine({
    id: 'apple-maps',
    capabilities: { rotation: true, pitch: true, userLocation: true, clustering: true, glyphs: ['sfSymbol'] },
    View: createAppleMapsView(options), // receives MapEngineViewProps<AppleMapsViewProps>
  })
}
```

The view receives resolved options (no defaults left to apply), layout props, the ref (implement
`MapViewHandle.locateUser`) and its own props. Keep the camera's zoom on the core's scale (a
512-point world at zoom 0) and convert inside the engine. Register a unique host view name and
native module name, so engines can be installed side by side.

## Develop

```bash
pnpm install
pnpm test        # vitest, both packages
pnpm typecheck   # tsc, including packages/maplibre/typecheck (the public API composes)
pnpm specs       # regenerate the maplibre engine's Nitrogen bindings (committed)
```

Releases run on [Changesets](https://changesets.dev), and both packages always share one version:

1. A PR that changes a package adds a changeset: `pnpm changeset` (pick the bump, write what a user
   notices). The Check workflow fails a PR that changes a package without one.
2. On main, the Release workflow opens a "chore: release packages" PR with the bumped versions and
   changelogs.
3. Merging it publishes both packages to npm, tags them and creates the GitHub Release. Publishing
   uses npm trusted publishing: the Release workflow's publish job proves who it is to npm with a
   GitHub OIDC token, so there is no npm token to leak, and every version carries a provenance
   attestation. Versions up to 0.2.1 are also on GitHub Packages; npm is the registry from now on.

## License

MIT
