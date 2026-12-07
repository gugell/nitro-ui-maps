package com.margelo.nitro.googlemaps

import android.annotation.SuppressLint
import android.content.Context
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.RectF
import android.graphics.drawable.Drawable

/**
 * Draws a marker image: a filled circle or rounded square with a border, a soft shadow and, when
 * the app has a drawable of that name (`androidDrawable`), the glyph tinted in the middle. The SF
 * Symbol (`sfSymbol`) is the iOS side's.
 */
internal fun MapMarkerImage.toBitmap(context: Context, density: Float): Bitmap {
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
  glyphDrawable(context)?.let { glyph ->
    val glyphSide = sizePx * 0.5f
    val left = (outer.centerX() - glyphSide / 2f).toInt()
    val top = (outer.centerY() - glyphSide / 2f).toInt()
    glyph.setBounds(left, top, left + glyphSide.toInt(), top + glyphSide.toInt())
    glyph.draw(canvas)
  }
  return bitmap
}

/** The app's drawable named `androidDrawable`, tinted in `glyphColor`; null without one. */
@SuppressLint("DiscouragedApi") // Looked up by name: the name comes from JavaScript.
private fun MapMarkerImage.glyphDrawable(context: Context): Drawable? {
  val name = androidDrawable ?: return null
  val id = context.resources.getIdentifier(name, "drawable", context.packageName)
  if (id == 0) return null
  val drawable = context.getDrawable(id)?.mutate() ?: return null
  drawable.setTint(rgbaToArgb(glyphColor))
  return drawable
}
