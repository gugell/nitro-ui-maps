package com.margelo.nitro.googlemaps

/** A 0xRRGGBBAA colour (what the spec carries) as Android's 0xAARRGGBB int. */
internal fun rgbaToArgb(rgba: Double): Int {
  val value = rgba.toLong() and 0xFFFFFFFFL
  return (((value and 0xFFL) shl 24) or (value ushr 8)).toInt()
}
