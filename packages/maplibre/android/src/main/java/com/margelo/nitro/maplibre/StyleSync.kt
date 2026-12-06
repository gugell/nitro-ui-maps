package com.margelo.nitro.maplibre

import org.maplibre.android.maps.Style
import org.maplibre.android.style.expressions.Expression
import org.maplibre.android.style.layers.CircleLayer
import org.maplibre.android.style.layers.SymbolLayer
import org.maplibre.android.style.sources.GeoJsonSource

/**
 * Applies GeoJSON to the style's sources. Keeps each source's newest JSON across styles (a prop
 * update lists only the sources that changed) and skips a source whose JSON is already applied;
 * MapLibre parses it off the main thread.
 */
internal class GeoJsonSourceSync {
  private val latest = LinkedHashMap<String, String>()
  private val applied = HashMap<String, String>()

  /** Takes the listed sources' new JSON and applies it to the style, once there is one. */
  fun update(sources: Array<MapSourceData>, style: Style?) {
    for (data in sources) latest[data.sourceId] = data.geoJSON
    if (style != null) apply(style)
  }

  /** A new style holds the style document's (empty) data: every source is applied again. */
  fun styleDidLoad(style: Style) {
    applied.clear()
    apply(style)
  }

  private fun apply(style: Style) {
    for ((id, json) in latest) {
      if (applied[id] == json) continue
      val source = style.getSourceAs<GeoJsonSource>(id) ?: continue
      source.setGeoJson(json)
      applied[id] = json
    }
  }
}

/** Sets layer filters from style-spec JSON, skipping a layer whose filter didn't change. */
internal class LayerFilterSync {
  private val applied = HashMap<String, String>()

  /** A new style has the style document's filters. */
  fun reset() = applied.clear()

  fun sync(filters: Array<MapLayerFilter>, style: Style) {
    for (filter in filters) {
      if (applied[filter.layerId] == filter.filterJSON) continue
      val expression = Expression.raw(filter.filterJSON)
      when (val layer = style.getLayer(filter.layerId)) {
        is CircleLayer -> layer.setFilter(expression)
        is SymbolLayer -> layer.setFilter(expression)
        else -> continue
      }
      applied[filter.layerId] = filter.filterJSON
    }
  }
}
