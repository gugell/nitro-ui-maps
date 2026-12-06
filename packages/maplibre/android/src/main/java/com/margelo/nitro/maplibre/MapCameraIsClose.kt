package com.margelo.nitro.maplibre

import org.maplibre.android.camera.CameraPosition
import kotlin.math.abs
import kotlin.math.pow

/**
 * Whether this camera is where the map already is: within about one screen point, a hundredth of a
 * zoom level and half a degree. The JS side echoes settled cameras back; those are not moves.
 */
internal fun MapCamera.isClose(to: CameraPosition): Boolean {
  val target = to.target ?: return false
  val degreesPerPoint = 360.0 / (512.0 * 2.0.pow(to.zoom))
  val headingDelta = heading?.let { abs(((it - to.bearing + 540.0) % 360.0) - 180.0) } ?: 0.0
  return abs(latitude - target.latitude) < degreesPerPoint &&
    abs(longitude - target.longitude) < degreesPerPoint &&
    abs(zoom - to.zoom) < 0.01 &&
    headingDelta < 0.5
}
