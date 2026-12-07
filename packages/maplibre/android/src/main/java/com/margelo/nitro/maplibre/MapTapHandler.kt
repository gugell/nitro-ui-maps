package com.margelo.nitro.maplibre

import android.graphics.RectF
import org.maplibre.android.camera.CameraUpdateFactory
import org.maplibre.android.geometry.LatLng
import org.maplibre.android.maps.MapLibreMap
import org.maplibre.android.style.sources.GeoJsonSource
import org.maplibre.geojson.Point

/**
 * Single taps (MapLibre waits out a double tap): a marker reports its id, a cluster zooms in to
 * where it splits, a line or shape reports its id, anything else reports the coordinate. Layers are queried top first.
 */
internal class MapTapHandler(
  private val density: Float,
  private val pressableLayerIds: () -> Array<String>,
  private val onMarker: (String) -> Unit,
  private val onPolyline: (String) -> Unit,
  private val onPolygon: (String) -> Unit,
  private val onMap: (LatLng) -> Unit,
) {
  fun attach(map: MapLibreMap) {
    map.addOnMapClickListener { latLng -> handle(map, latLng) }
  }

  private fun handle(map: MapLibreMap, latLng: LatLng): Boolean {
    val point = map.projection.toScreenLocation(latLng)
    val slop = SLOP_POINTS * density
    val area = RectF(point.x - slop, point.y - slop, point.x + slop, point.y + slop)
    for (layerId in pressableLayerIds()) {
      val feature = map.queryRenderedFeatures(area, layerId).firstOrNull() ?: continue
      if (feature.hasNonNullValueForProperty(MARKER_ID)) {
        onMarker(feature.getStringProperty(MARKER_ID))
        return true
      }
      if (feature.hasNonNullValueForProperty(POINT_COUNT)) {
        val center = (feature.geometry() as? Point)?.let { LatLng(it.latitude(), it.longitude()) } ?: latLng
        val source = map.style?.getSourceAs<GeoJsonSource>(MARKERS_SOURCE)
        val zoom = source?.let { runCatching { it.getClusterExpansionZoom(feature).toDouble() }.getOrNull() }
          ?: (map.cameraPosition.zoom + 2.0)
        map.animateCamera(CameraUpdateFactory.newLatLngZoom(center, zoom))
        return true
      }
      if (feature.hasNonNullValueForProperty(POLYLINE_ID)) {
        onPolyline(feature.getStringProperty(POLYLINE_ID))
        return true
      }
      if (feature.hasNonNullValueForProperty(POLYGON_ID)) {
        onPolygon(feature.getStringProperty(POLYGON_ID))
        return true
      }
    }
    onMap(latLng)
    return false
  }

  private companion object {
    const val SLOP_POINTS = 12f
    const val MARKER_ID = "markerId"
    const val POLYLINE_ID = "polylineId"
    const val POLYGON_ID = "polygonId"
    const val POINT_COUNT = "point_count"
    const val MARKERS_SOURCE = "nitro-maps-markers"
  }
}
