package com.margelo.nitro.googlemaps

import com.google.android.gms.maps.model.Dash
import com.google.android.gms.maps.model.Dot
import com.google.android.gms.maps.model.Gap
import com.google.android.gms.maps.model.PatternItem

/**
 * The spec's dash (on and off lengths in points, caps already folded in; an on length of 0 is a
 * dot) as Google's pattern in pixels. Null for a solid stroke.
 */
internal fun strokePattern(dash: DoubleArray, density: Float): List<PatternItem>? {
  if (dash.isEmpty()) return null
  return dash.mapIndexed { index, points ->
    val pixels = (points * density).toFloat()
    when {
      index % 2 == 1 -> Gap(pixels)
      pixels <= 0f -> Dot()
      else -> Dash(pixels)
    }
  }
}
