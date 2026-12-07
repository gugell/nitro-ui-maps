# nitro-ui-maps

One map API for [NitroUI](https://github.com/margelo) apps, with the engine as a choice you make
once. Screens describe the map (camera, markers, clusters, gestures, the user's location); an engine
package draws it natively.

**Documentation: [gugell.github.io/nitro-ui-maps](https://gugell.github.io/nitro-ui-maps/)**

| Package                                                     | What it is                                                                                     |
| ----------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| [`@gugell/nitro-ui-maps`](packages/core)                    | The core: `MapView`, `MapProvider`, the engine contract and the option types. Pure TypeScript. |
| [`@gugell/nitro-ui-maps-maplibre`](packages/maplibre)       | The MapLibre Native engine (iOS and Android), any MapLibre style.                              |
| [`@gugell/nitro-ui-maps-apple-maps`](packages/apple-maps)   | The Apple Maps engine (MapKit, iOS), no API key.                                               |
| [`@gugell/nitro-ui-maps-google-maps`](packages/google-maps) | The Google Maps engine (Maps SDK for Android and iOS), your API key.                           |

More engines are packages implementing the same contract.

## Quick start

```bash
pnpm add @gugell/nitro-ui-maps @gugell/nitro-ui-maps-maplibre
```

```tsx
import { MapView } from '@gugell/nitro-ui-maps'
import { createMapLibreEngine } from '@gugell/nitro-ui-maps-maplibre'

const engine = createMapLibreEngine() // module scope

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

- Engines are values: create one with its package's factory, then pass it to a view, provide it to
  a tree with `MapProvider`, or bind a component with `createMapView`.
  [Engines](https://gugell.github.io/nitro-ui-maps/guide/engines)
- Screens pass engine-neutral options. The core fills every default, so maps look alike on every
  engine. [Concepts](https://gugell.github.io/nitro-ui-maps/guide/concepts)
- Selection, clustering and re-renders stay cheap. [Performance](https://gugell.github.io/nitro-ui-maps/guide/performance)
- Upgrading from 0.2: [Migrating to 0.3](https://gugell.github.io/nitro-ui-maps/guide/migrating)

## Example app

`example/` is a NitroUI app with every use case (markers and clusters, directions, traffic, flights,
filled zones, outlines, presses) on every engine the platform has. Screenshots and how to run it:
[Example app](https://gugell.github.io/nitro-ui-maps/guide/examples).

## Develop

```bash
pnpm install
pnpm test        # vitest, both packages
pnpm typecheck   # tsc, including packages/maplibre/typecheck (the public API composes)
pnpm specs       # regenerate the maplibre engine's Nitrogen bindings (committed)
pnpm lint        # oxlint
pnpm format      # oxfmt (CI runs format:check)
pnpm docs:dev    # the docs site, live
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
