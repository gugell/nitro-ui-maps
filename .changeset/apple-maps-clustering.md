---
'@gugell/nitro-ui-maps-apple-maps': minor
---

Apple Maps clusters the way MapLibre does: the cluster style's `radius` and `maxZoom` now apply. At each whole zoom up to `maxZoom`, markers within `radius` points merge into one bubble at their centre, and above `maxZoom` every marker shows. A tap on a bubble centres it at the zoom where it splits, and the selected marker shows above its cluster while the cluster still counts it. MapKit no longer merges or hides markers by overlap.
