# How it fits together

```
screen ── <MapView engine options> ──▶ core: fill defaults, keep identities stable,
                                         warn about options the engine can't draw
                                                 │
                                                 ▼
                                   engine.View(resolved options + engine props)
                                                 │
                                                 ▼
                                   native map (MapLibre Native, …)
```

## Options, not paint

A screen says what it wants in engine-neutral terms: `clustering`, `pointStyle`, `gestures`,
`userLocation`. The core fills every default in one place (`resolveMapViewOptions`), so an engine
never applies its own, and the same options look the same on every engine.

## Engines are values

An engine is an object: an `id`, a `name`, its `capabilities` and its `View`. An engine package
exports a factory, `createMapLibreEngine(options)`, that you call once with your configuration. You
keep the engine at module scope and pass it around, much as a camera library hands you a device
object.

## Capabilities

Each engine declares what it can draw: clustering, rotation, pitch, the user's location, and which
glyph kinds. Read them before you rely on an option. A view also warns once about an option its
engine would ignore. To choose between several engines, rank them by what a screen needs with
`getMapEngine`; see [Engines](/guide/engines#choosing-an-engine).

## Escape hatches stay with the engine

What the shared options can't express (MapLibre paint expressions, fonts, a style URL) belongs to
that engine. It is a typed prop of the engine's views, or an option of its factory, never an untyped
bag on `MapView`.

## Identity is the contract

The view resolves each option only when it changes, and an engine sends native only what changed.
Small options are compared by content, so writing them inline is fine. Markers are compared by
identity, so memoize the array. See [Performance](/guide/performance).
