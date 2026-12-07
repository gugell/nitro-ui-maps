internal import MapKit
internal import NitroUIRenderer
internal import UIKit

/// How one polygon is filled and outlined.
struct ShapeStyle {
  let fill: UIColor
  let stroke: UIColor
  let width: CGFloat
  /// On and off lengths in points; empty for solid.
  let dash: [CGFloat]
}

/// Keeps the map's polygon overlays in step with the polygons. Each is one MKPolygon (its holes as
/// interior polygons), inserted under every line at the bottom of the roads level, in order. Any
/// change re-inserts them all, so they stay in order.
final class PolygonSync {
  private var drawn: [(shape: AppleMapPolygon, overlay: MKPolygon)] = []
  private var styles: [ObjectIdentifier: ShapeStyle] = [:]

  func update(_ polygons: [AppleMapPolygon], on map: MKMapView) {
    var seen: Set<String> = []
    let wanted = polygons.filter { seen.insert($0.id).inserted }
    guard wanted.map(\.key) != drawn.map(\.shape.key) else { return }
    map.removeOverlays(drawn.map(\.overlay))
    styles = [:]
    drawn = wanted.map { shape in
      let overlay = makePolygon(shape.outer, holes: shape.holes.map { makePolygon($0, holes: []) })
      styles[ObjectIdentifier(overlay)] = ShapeStyle(
        fill: UIColor(rgba: UInt32(clamping: Int64(shape.fillColor))).withAlphaComponent(CGFloat(shape.fillOpacity)),
        stroke: UIColor(rgba: UInt32(clamping: Int64(shape.strokeColor))),
        width: CGFloat(shape.strokeWidth),
        dash: shape.strokeDash.map { CGFloat($0) }
      )
      return (shape, overlay)
    }
    // Lines are added on top of the level; shapes go in at its bottom, so every line draws above them.
    for (index, entry) in drawn.enumerated() {
      map.insertOverlay(entry.overlay, at: index, level: .aboveRoads)
    }
  }

  /// The renderer for one of this sync's overlays.
  func renderer(for overlay: MKOverlay) -> MKOverlayRenderer? {
    guard let polygon = overlay as? MKPolygon, let style = styles[ObjectIdentifier(polygon)] else { return nil }
    let renderer = MKPolygonRenderer(polygon: polygon)
    renderer.fillColor = style.fill
    renderer.strokeColor = style.width > 0 ? style.stroke : .clear
    renderer.lineWidth = style.width
    renderer.lineJoin = .round
    renderer.lineCap = .round
    renderer.lineDashPattern = style.dash.isEmpty ? nil : style.dash.map { NSNumber(value: Double($0)) }
    return renderer
  }

  /// The top polygon whose area holds the point (outside its holes), if any.
  func polygonId(at point: MKMapPoint) -> String? {
    drawn.reversed().first { $0.overlay.encloses(point) }?.shape.id
  }

  private func makePolygon(_ ring: AppleMapRing, holes: [MKPolygon]) -> MKPolygon {
    var points = ring.coordinates.map { CLLocationCoordinate2D(latitude: $0.latitude, longitude: $0.longitude) }
    return MKPolygon(coordinates: &points, count: points.count, interiorPolygons: holes.isEmpty ? nil : holes)
  }
}

extension AppleMapPolygon {
  /// Everything that changes how the polygon is drawn.
  var key: String {
    let rings = ([outer] + holes)
      .map { $0.coordinates.map { "\($0.latitude),\($0.longitude)" }.joined(separator: ";") }
      .joined(separator: "|")
    return "\(id)|\(rings)|\(fillColor)|\(fillOpacity)|\(strokeColor)|\(strokeWidth)|\(strokeDash)"
  }
}

extension MKPolygon {
  /// Whether the point is inside the outer ring and outside every hole.
  func encloses(_ point: MKMapPoint) -> Bool {
    guard ringContains(point) else { return false }
    return !(interiorPolygons ?? []).contains { $0.ringContains(point) }
  }

  /// Even-odd ray casting over this polygon's own ring, in map points.
  private func ringContains(_ point: MKMapPoint) -> Bool {
    let vertices = points()
    var inside = false
    var j = pointCount - 1
    for i in 0..<pointCount {
      let a = vertices[i]
      let b = vertices[j]
      if (a.y > point.y) != (b.y > point.y), point.x < (b.x - a.x) * (point.y - a.y) / (b.y - a.y) + a.x {
        inside.toggle()
      }
      j = i
    }
    return inside
  }
}
