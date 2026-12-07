package com.margelo.nitro.googlemaps

import com.google.android.gms.maps.model.CameraPosition
import kotlin.math.abs
import kotlin.math.pow

/**
 * The shared zoom counts a 512-point world at zoom 0; Google's counts a 256-dp one. The same view
 * is one Google level higher: Google zoom = shared zoom + 1.
 */
internal const val GOOGLE_ZOOM_OFFSET = 1.0

internal fun googleZoom(sharedZoom: Double): Float = (sharedZoom + GOOGLE_ZOOM_OFFSET).toFloat()

internal fun sharedZoom(googleZoom: Float): Double = googleZoom.toDouble() - GOOGLE_ZOOM_OFFSET

/** The map's camera as the spec's, in the shared zoom. */
internal fun CameraPosition.toMapCamera(): MapCamera =
  MapCamera(latitude = target.latitude, longitude = target.longitude, zoom = sharedZoom(zoom), heading = bearing.toDouble())

/**
 * Whether this camera is where the map already is: within about one screen point, a hundredth of a
 * zoom level and half a degree. The JS side echoes settled cameras back; those are not moves.
 */
internal fun MapCamera.isClose(to: CameraPosition): Boolean {
  val degreesPerPoint = 360.0 / (256.0 * 2.0.pow(to.zoom.toDouble()))
  val headingDelta = heading?.let { abs(((it - to.bearing + 540.0) % 360.0) - 180.0) } ?: 0.0
  return abs(latitude - to.target.latitude) < degreesPerPoint &&
    abs(longitude - to.target.longitude) < degreesPerPoint &&
    abs(googleZoom(zoom) - to.zoom) < 0.01 &&
    headingDelta < 0.5
}
