# Gestures

The platform map owns every gesture: pan with inertia, pinch, double-tap and two-finger-tap zoom,
rotate and pitch. `gestures` switches them:

```tsx
<MapView engine={engine} gestures={{ rotate: false }} />
```

| Gesture  | Default |
| -------- | ------- |
| `pan`    | on      |
| `zoom`   | on      |
| `rotate` | on      |
| `pitch`  | off     |

Unset keys keep their defaults. An engine without `rotation` or `pitch` ignores those keys and warns
once.
