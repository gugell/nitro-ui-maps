---
'@gugell/nitro-ui-maps': patch
'@gugell/nitro-ui-maps-maplibre': patch
---

Faster updates. Picking a marker now changes a layer filter and the one-marker source instead of
re-sending every marker; marker features are serialized once per marker object; only sources whose
data changed reach native, and native parses them off the main thread. Marker icons are drawn off
the main thread and only when new or changed, and icons no longer in use are removed. Inline
options (camera, gestures, clustering, …) and inline callbacks no longer rebuild the style or
re-send props each render. The selected marker now stays counted in its cluster.
