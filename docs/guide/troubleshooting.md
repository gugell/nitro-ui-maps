# Troubleshooting

### "MapView needs an engine"

A `MapView` has no `engine` prop and no `<MapProvider>` above it. Pass `engine={…}`, or wrap the
tree in a provider.

### The map reloads or flashes on every render

An engine, or a `createMapView` component, is being created inside a component. Move it to module
scope.

### Swiping a carousel scrolls it twice

The camera settle from the carousel's own glide is being fed back into the carousel. React only
when `userInitiated` is true; see [Camera](/guide/camera#programmatic-moves-and-the-feedback-loop).

### Every pick is slow with many markers

The markers are rebuilt on selection. Use `selectedMarkerId` with
[`selectedIcon`](/guide/selection), and memoize markers without the selection.

### `[nitro-ui-maps] <engine>: … is not supported`

The view uses an option that the engine can't draw, and the option is ignored. Check
`engine.capabilities`, or pick another engine with [`getMapEngine`](/guide/engines#choosing-an-engine).

### `mapStyle` is a type error

Engine props exist only on a view that knows its engine: `<MapView engine={engine}>` or
`createMapView(engine)`. A provided `MapView` can't take them.

### `MapProvider` rejects my engine

The engine has a required prop, which a provided view could never pass. Pass that engine to the
view instead.

### Glyphs don't show

- On iOS, check the SF Symbol name.
- On Android, the drawable must exist in the **app's** resources (`res/drawable/<name>.xml`).
- Check that `engine.capabilities.glyphs` includes the kind.

### The native module isn't found

Run `nitro-ui prepare`. For a symlinked install, list the engine in `app.json` → `modules`.
