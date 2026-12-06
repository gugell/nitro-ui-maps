# Camera

The camera is **controlled**: you hold it in state, the map draws it, and the map reports where it
settles.

```tsx
const [camera, setCamera] = useState<MapCamera>({ latitude: 48.2082, longitude: 16.3738, zoom: 12 })

<MapView engine={engine} camera={camera} onCameraChange={setCamera} />
```

```ts
interface MapCamera {
  latitude: number
  longitude: number
  zoom: number
  heading?: number // degrees clockwise from north; undefined keeps the map's
}
```

## Zoom scale

`zoom` uses the vector-map scale: a 512-point world at zoom 0, as MapLibre and Mapbox count it.
That is one level below the 256-pixel zoom in raster tile URLs. Every engine converts from this one
scale. `zoomForRegion` and `regionForZoom` convert between a camera and a centre with a span, for a
view of a given size in points:

```ts
const camera = zoomForRegion(region, { width, height }) // fits the span in the view
const region = regionForZoom(camera, { width, height }) // what the camera shows
```

## `onCameraChange(camera, userInitiated)`

It fires once the camera **settles**, not on every frame of a move:

- `userInitiated` is `true` when the reader's gesture (pan, pinch, rotate) moved the map;
- it is `false` when a new `camera` prop moved it.

Feeding the settled camera back is safe. A camera within a point of where the map already is
doesn't move it again.

### Programmatic moves and the feedback loop

When your UI drives the camera (a carousel that glides to the focused card, a list that flies to an
item), only feed **gesture** settles back into that UI:

```tsx
<MapView
  engine={engine}
  camera={camera}
  onCameraChange={(settled, userInitiated) => {
    setCamera(settled)
    // Re-list the cards only for the reader's own pans, not for the glide the carousel started.
    if (userInitiated) setVisibleArea(settled)
  }}
/>
```

Otherwise, a swipe moves the camera, the settle re-lists the cards, and the carousel scrolls a
second time.

## Insets

Views drawn over the map (a header, a bottom sheet, a carousel) hide part of it. Tell the map, and
the camera centres in what's left:

```tsx
<MapView engine={engine} insets={{ top: 0, right: 0, bottom: sheetHeight, left: 0 }} />
```

## Centering on the user

`locateUser` lives on the view's ref; see [The user's location](/guide/user-location).
