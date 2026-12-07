package com.margelo.nitro.googlemaps

import com.google.android.gms.maps.GoogleMap
import com.google.android.gms.maps.model.ButtCap
import com.google.android.gms.maps.model.Cap
import com.google.android.gms.maps.model.JointType
import com.google.android.gms.maps.model.LatLng
import com.google.android.gms.maps.model.Polygon
import com.google.android.gms.maps.model.PolygonOptions
import com.google.android.gms.maps.model.Polyline
import com.google.android.gms.maps.model.PolylineOptions
import com.google.android.gms.maps.model.RoundCap
import com.google.android.gms.maps.model.SquareCap
import com.google.android.gms.maps.model.StyleSpan

/**
 * Draw order. Google draws every marker above every shape; among shapes a higher z draws on top.
 * Polygons sit under polylines, each list in its order, and a line's border just under the line.
 */
private const val POLYGON_Z = 0f
private const val POLYLINE_Z = 100_000f

private fun MapCoordinate.toLatLng() = LatLng(latitude, longitude)

private fun GoogleMapLineCap.toCap(): Cap = when (this) {
  GoogleMapLineCap.ROUND -> RoundCap()
  GoogleMapLineCap.BUTT -> ButtCap()
  GoogleMapLineCap.SQUARE -> SquareCap()
}

private fun GoogleMapLineJoin.toJointType(): Int = when (this) {
  GoogleMapLineJoin.ROUND -> JointType.ROUND
  GoogleMapLineJoin.MITER -> JointType.DEFAULT
  GoogleMapLineJoin.BEVEL -> JointType.BEVEL
}

/**
 * The polylines, by id: a line already drawn is updated in place, so a list that changes one line
 * doesn't redraw the rest. A border is a wider solid line under the line; a line with several
 * colours is one line with a colour span per run. Both parts are tappable and carry the line's id.
 */
internal class PolylineLayer(private val density: Float) {
  private class Drawn(val line: Polyline, var border: Polyline?)

  private val drawn = mutableMapOf<String, Drawn>()

  fun sync(map: GoogleMap, lines: Array<GoogleMapPolyline>) {
    val keep = HashSet<String>()
    lines.forEachIndexed { index, spec ->
      if (spec.coordinates.size < 2 || !keep.add(spec.id)) return@forEachIndexed
      val points = spec.coordinates.map { it.toLatLng() }
      val z = POLYLINE_Z + index * 2f
      val current = drawn[spec.id]
      val line = current?.line ?: map.addPolyline(PolylineOptions().add(points[0]).clickable(true))
      line.tag = spec.id
      line.points = points
      line.width = (spec.width * density).toFloat()
      applyColors(line, spec)
      line.pattern = strokePattern(spec.dash, density)
      line.startCap = spec.cap.toCap()
      line.endCap = spec.cap.toCap()
      line.jointType = spec.join.toJointType()
      line.isGeodesic = spec.geodesic
      line.zIndex = z + 1f
      val border = syncBorder(map, current?.border, spec, points, z)
      if (current == null) drawn[spec.id] = Drawn(line, border) else current.border = border
    }
    val gone = drawn.keys - keep
    for (id in gone) drawn.remove(id)?.let { it.line.remove(); it.border?.remove() }
  }

  private fun applyColors(line: Polyline, spec: GoogleMapPolyline) {
    val runs = spec.runs
    val first = runs.firstOrNull()
    line.color = rgbaToArgb(first?.color ?: 0.0)
    line.spans = if (runs.size > 1) runs.map { run -> StyleSpan(rgbaToArgb(run.color), (run.coordinates.size - 1).toDouble()) } else emptyList()
  }

  private fun syncBorder(map: GoogleMap, current: Polyline?, spec: GoogleMapPolyline, points: List<LatLng>, z: Float): Polyline? {
    if (spec.borderWidth <= 0.0) {
      current?.remove()
      return null
    }
    val border = current ?: map.addPolyline(PolylineOptions().add(points[0]).clickable(true))
    border.tag = spec.id
    border.points = points
    border.width = ((spec.width + spec.borderWidth * 2) * density).toFloat()
    border.color = rgbaToArgb(spec.borderColor)
    border.startCap = spec.cap.toCap()
    border.endCap = spec.cap.toCap()
    border.jointType = spec.join.toJointType()
    border.isGeodesic = spec.geodesic
    border.zIndex = z
    return border
  }

  fun clear() {
    drawn.values.forEach { it.line.remove(); it.border?.remove() }
    drawn.clear()
  }
}

/**
 * The polygons, by id, updated in place like the lines: the outer ring, its holes, a fill (its
 * opacity already in the colour) and an outline with its pattern. Tappable only while the app
 * listens for polygon taps, so a tap inside an area is a map tap otherwise.
 */
internal class PolygonLayer(private val density: Float) {
  private val drawn = mutableMapOf<String, Polygon>()
  private var pressable = false

  fun sync(map: GoogleMap, shapes: Array<GoogleMapPolygon>) {
    val keep = HashSet<String>()
    shapes.forEachIndexed { index, spec ->
      if (spec.outer.coordinates.size < 3 || !keep.add(spec.id)) return@forEachIndexed
      val outer = spec.outer.coordinates.map { it.toLatLng() }
      val polygon = drawn[spec.id] ?: map.addPolygon(PolygonOptions().addAll(outer)).also { drawn[spec.id] = it }
      polygon.tag = spec.id
      polygon.points = outer
      polygon.holes = spec.holes.filter { it.coordinates.size >= 3 }.map { ring -> ring.coordinates.map { it.toLatLng() } }
      polygon.fillColor = rgbaToArgb(spec.fillColor)
      polygon.strokeColor = rgbaToArgb(spec.strokeColor)
      polygon.strokeWidth = (spec.strokeWidth * density).toFloat()
      polygon.strokePattern = strokePattern(spec.strokeDash, density)
      polygon.strokeJointType = JointType.ROUND
      polygon.zIndex = POLYGON_Z + index
      polygon.isClickable = pressable
    }
    val gone = drawn.keys - keep
    for (id in gone) drawn.remove(id)?.remove()
  }

  fun setPressable(on: Boolean) {
    pressable = on
    drawn.values.forEach { it.isClickable = on }
  }

  fun clear() {
    drawn.values.forEach { it.remove() }
    drawn.clear()
  }
}
