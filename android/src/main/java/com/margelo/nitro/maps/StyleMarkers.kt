package com.margelo.nitro.maps

import org.maplibre.android.maps.Style
import org.maplibre.android.style.sources.GeoJsonSource

/** Puts each source's GeoJSON into the style's source of that id (the style declares them). */
internal fun Style.apply(sources: Array<MapSourceData>) {
  for (source in sources) getSourceAs<GeoJsonSource>(source.sourceId)?.setGeoJson(source.geoJSON)
}

/** Adds (or replaces) the marker images the layers name. */
internal fun Style.add(images: Array<MapMarkerImage>, density: Float) {
  for (image in images) addImage(image.name, image.toBitmap(density))
}
