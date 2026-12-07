package com.margelo.nitro.googlemaps

import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.Typeface
import com.google.android.gms.maps.model.BitmapDescriptor
import com.google.android.gms.maps.model.BitmapDescriptorFactory
import kotlin.math.roundToInt

/**
 * Cluster bubbles in the app's cluster style: the step's diameter and fill for the count, a
 * border, and the count in the middle (abbreviated as MapLibre does: 1.2k, 12k). Each look is
 * drawn once per style.
 */
internal class ClusterBubbles(private val density: Float) {
  private var style: GoogleMapClusterStyle? = null
  private val descriptors = mutableMapOf<String, BitmapDescriptor>()

  fun setStyle(newStyle: GoogleMapClusterStyle?) {
    if (newStyle == style) return
    style = newStyle
    descriptors.clear()
  }

  fun descriptor(count: Int): BitmapDescriptor? {
    val style = style ?: return null
    val step = style.steps.lastOrNull { it.minCount <= count } ?: style.steps.firstOrNull() ?: return null
    val label = abbreviated(count)
    val key = "${step.minCount}|$label"
    return descriptors.getOrPut(key) { BitmapDescriptorFactory.fromBitmap(draw(style, step, label)) }
  }

  private fun draw(style: GoogleMapClusterStyle, step: GoogleMapClusterStep, label: String): Bitmap {
    val diameter = (step.diameter.toFloat() * density).coerceAtLeast(1f)
    val shadow = 2f * density
    val side = (diameter + shadow * 2).roundToInt()
    val bitmap = Bitmap.createBitmap(side, side, Bitmap.Config.ARGB_8888)
    val canvas = Canvas(bitmap)
    val center = side / 2f
    val radius = diameter / 2f
    val paint = Paint(Paint.ANTI_ALIAS_FLAG)
    paint.color = rgbaToArgb(style.borderColor)
    paint.setShadowLayer(shadow, 0f, shadow / 2f, 0x40000000)
    canvas.drawCircle(center, center, radius, paint)
    paint.clearShadowLayer()
    paint.color = rgbaToArgb(step.color)
    canvas.drawCircle(center, center, (radius - style.borderWidth.toFloat() * density).coerceAtLeast(0f), paint)
    paint.color = rgbaToArgb(style.textColor)
    paint.textSize = style.textSize.toFloat() * density
    paint.typeface = Typeface.DEFAULT_BOLD
    paint.textAlign = Paint.Align.CENTER
    val baseline = center - (paint.descent() + paint.ascent()) / 2f
    canvas.drawText(label, center, baseline, paint)
    return bitmap
  }

  private fun abbreviated(count: Int): String = when {
    count >= 10_000 -> "${(count / 1000.0).roundToInt()}k"
    count >= 1_000 -> "${(count / 100.0).roundToInt() / 10.0}k"
    else -> count.toString()
  }
}
