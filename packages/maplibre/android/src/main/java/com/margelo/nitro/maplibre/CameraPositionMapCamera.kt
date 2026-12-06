package com.margelo.nitro.maplibre

import org.maplibre.android.camera.CameraPosition

/** The map's camera as the spec's, or null before the map has a target. */
internal fun CameraPosition.toMapCamera(): MapCamera? {
  val target = target ?: return null
  return MapCamera(latitude = target.latitude, longitude = target.longitude, zoom = zoom, heading = bearing)
}
