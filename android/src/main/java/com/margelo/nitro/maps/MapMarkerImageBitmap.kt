package com.margelo.nitro.maps

import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.RectF

/**
 * Draws a marker image: a filled circle or rounded square with a border and a soft shadow.
 * Android has no SF Symbols, so `symbol` is not drawn here (the iOS side draws it).
 */
internal fun MapMarkerImage.toBitmap(density: Float): Bitmap {
  val shadow = 2f * density
  val sizePx = (size.toFloat() * density).coerceAtLeast(1f)
  val side = (sizePx + shadow * 2).toInt()
  val bitmap = Bitmap.createBitmap(side, side, Bitmap.Config.ARGB_8888)
  val canvas = Canvas(bitmap)
  val border = borderWidth.toFloat() * density
  val outer = RectF(shadow, shadow, shadow + sizePx, shadow + sizePx)
  val inner = RectF(outer.left + border, outer.top + border, outer.right - border, outer.bottom - border)
  val radius = when (shape) {
    MapMarkerShape.CIRCLE -> sizePx / 2f
    MapMarkerShape.ROUNDEDSQUARE -> sizePx * 0.28f
  }
  val innerRadius = (radius - border).coerceAtLeast(0f)
  val paint = Paint(Paint.ANTI_ALIAS_FLAG)
  paint.color = rgbaToArgb(borderColor)
  paint.setShadowLayer(shadow, 0f, shadow / 2f, 0x40000000)
  canvas.drawRoundRect(outer, radius, radius, paint)
  paint.clearShadowLayer()
  paint.color = rgbaToArgb(fillColor)
  canvas.drawRoundRect(inner, innerRadius, innerRadius, paint)
  return bitmap
}
