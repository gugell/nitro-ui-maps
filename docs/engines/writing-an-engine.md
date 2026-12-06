# Writing an engine

An engine is a package with a native view and a factory. The factory returns
`createMapEngine({ … })`.

```ts
import { createMapEngine, type MapEngine } from '@gugell/nitro-ui-maps'

export interface AppleMapsOptions {
  readonly pointOfInterestFilter?: 'all' | 'none'
}

/** Props only this engine's views take. */
export interface AppleMapsViewProps {
  readonly mapType?: 'standard' | 'satellite' | 'hybrid'
}

export type AppleMapsEngine = MapEngine<AppleMapsViewProps>

export function createAppleMapsEngine(options: AppleMapsOptions = {}): AppleMapsEngine {
  return createMapEngine<AppleMapsViewProps>({
    id: 'apple-maps', // kebab-case, unique
    name: 'Apple Maps',
    capabilities: { clustering: true, rotation: true, pitch: true, userLocation: true, glyphs: ['sfSymbol'] },
    View: createAppleMapsView(options),
  })
}
```

`createMapEngine` checks the id, fills undeclared capabilities as off, and freezes the engine.

## The view

```tsx
function createAppleMapsView(options: AppleMapsOptions) {
  return function AppleMapsView(props: MapEngineViewProps<AppleMapsViewProps>) {
    // props: ResolvedMapViewOptions & layout props & ref & AppleMapsViewProps
  }
}
```

What it receives:

- **Resolved options.** Every default is already applied and invalid markers are dropped. Never apply
  defaults of your own; that is what keeps maps alike across engines.
- **Stable identities.** Each option keeps its identity until its content changes, and callbacks are
  stable. Key your native updates on identity: `useEffect(…, [props.markers])` runs only when the
  markers really changed.
- **The ref.** Implement `MapViewHandle.locateUser(zoom?)`.
- **Your own props**, typed.

## Rules

- **One zoom scale.** Take `camera.zoom` on the core's scale (a 512-point world at zoom 0) and
  convert inside the engine. `regionForZoom` and `zoomForRegion` help.
- **Settle, don't stream.** Call `onCameraChange(camera, userInitiated)` once the camera settles.
  Report `userInitiated` truthfully: screens rely on it to avoid feedback loops.
- **Ignore an echo.** A `camera` within a point of where the map already is must not move it.
- **Honest capabilities.** Declare only what you draw. The core warns about the rest.
- **Unique native names.** Register a unique host view name and native module name, so engines can
  be installed side by side.

## Testing

`resolveMapViewOptions`, the `resolve*` helpers, `useMapViewOptions` and `unsupportedOptions` are
exported, so an engine can test its mapping from resolved options to native calls without a device.
