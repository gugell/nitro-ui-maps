# Performance

A map view re-renders as often as its screen does. The library keeps that cheap: the work that
reaches native depends on **what changed**, not on how often you render.

## What the view does for you

- **Small options compare by content.** `camera`, `markerIcons`, `pointStyle`, `clustering`,
  `gestures`, `userLocation` and `insets` keep their identity while their content stays the same.
  Writing <span v-pre>`gestures={{ pitch: false }}`</span> inline costs nothing.
- **Callbacks are stable.** Each of `onCameraChange`, `onMarkerPress` and `onMapPress` is one function
  for the view's life that calls the latest one you passed. Inline arrows never re-send a callback to
  native.
- **Only changed sources cross.** MapLibre sends a GeoJSON source to native only when its data
  changes. A pick sends the one-marker selected source, not every marker.
- **Icons render once.** Each marker icon is drawn natively once, then reused by name.

## What you do

1. **Memoize `markers`.** Markers compare by identity, so a new array means re-sending every
   marker.

   ```tsx
   const markers = useMemo(() => places.map(toMarker), [places])
   ```

2. **Keep the selection out of the markers.** Use `selectedMarkerId` and
   [`selectedIcon`](/guide/selection). Never rebuild markers on a pick.
3. **Create engines and bound views at module scope.** A new engine is a new component, so the
   map remounts.
4. **Don't echo programmatic moves.** When your UI moves the camera, react to `onCameraChange` only
   when `userInitiated` is true. See [Camera](/guide/camera#programmatic-moves-and-the-feedback-loop).
5. **Feeding the camera back is fine.** A camera within a point of where the map is doesn't move it.

## Measured

Main-thread time across 20 marker picks in a production app, on iOS (Release build), with 0.2.0
and with 0.2.1. In 0.2.1 the native side re-renders only icons that changed and re-sends only
changed sources:

| Work                      | 0.2.0  | 0.2.1                       |
| ------------------------- | ------ | --------------------------- |
| Icon rendering            | 87 ms  | 0 ms                        |
| GeoJSON encoding          | 96 ms  | 0 ms                        |
| `setImage` (style images) | 144 ms | 50 ms (the first load only) |
| JavaScript (Hermes)       | 698 ms | 535 ms                      |
