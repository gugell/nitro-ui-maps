# The user's location

```tsx
<MapView engine={engine} userLocation />                       // the engine's colour
<MapView engine={engine} userLocation={{ color: '#0EA5E9' }} />
```

The dot shows once the app may read the location. **The map never asks for permission by itself.**

## Centering on the user

```tsx
const map = useRef<MapViewHandle>(null)

<MapView engine={engine} ref={map} userLocation />

const result = await map.current?.locateUser(15) // zoom; the current zoom when omitted
```

`locateUser` asks for when-in-use permission the first time, shows the user, and centres on them.
It resolves to one of:

- `'located'`
- `'denied'`: the user refused, or refused earlier.
- `'unavailable'`: no fix came, the view went away, or a newer `locateUser` call replaced this one.

## Permissions

- **iOS**: add `NSLocationWhenInUseUsageDescription` to `Info.plist`.
- **Android**: add `ACCESS_COARSE_LOCATION` and `ACCESS_FINE_LOCATION` to `AndroidManifest.xml`.
