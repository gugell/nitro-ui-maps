# Clustering

Close markers merge into bubbles that show how many markers they hold.

```tsx
<MapView engine={engine} markers={markers} clustering />
```

`true` uses the defaults. An object changes them:

```tsx
<MapView
  engine={engine}
  markers={markers}
  clustering={{
    radius: 50, // how near, in points, markers merge
    maxZoom: 14, // the last zoom that clusters
    steps: [
      { minCount: 1, diameter: 40, color: '#7C3AED' },
      { minCount: 10, diameter: 52, color: '#6D28D9' },
      { minCount: 50, diameter: 64, color: '#5B21B6' },
    ],
    borderColor: '#FFFFFF',
    borderWidth: 3,
    textColor: '#FFFFFF',
    textSize: 13,
  }}
/>
```

- `steps` set a bubble's size and colour by count. They are sorted smallest first, and the first
  step applies from one marker up.
- Above `maxZoom`, every marker shows on its own.
- A tap on a cluster zooms to where it splits.
- The [selected marker](/guide/selection) is drawn above the clusters.

An engine without the `clustering` capability shows markers unclustered and warns once.
