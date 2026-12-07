internal import MapKit
internal import NitroUIRenderer
internal import UIKit

/// How one overlay is stroked.
struct LineStroke {
  let color: UIColor
  let width: CGFloat
  /// On and off lengths in points; empty for solid.
  let dash: [CGFloat]
  let cap: CGLineCap
  let join: CGLineJoin
}

/// The overlays drawn for one polyline: its border (if any) under its colour runs.
struct DrawnPolyline {
  let id: String
  let line: AppleMapPolyline
  let overlays: [MKPolyline]
}

/// Keeps the map's overlays in step with the polylines. A line is MapKit polylines (geodesic ones
/// follow the great circle): a border as one wider line, then a line per colour run. Lines that
/// didn't change keep their overlays; any change re-adds every line, so they stay in order.
final class PolylineSync {
  private var drawn: [DrawnPolyline] = []
  private var strokes: [ObjectIdentifier: LineStroke] = [:]

  func update(_ polylines: [AppleMapPolyline], on map: MKMapView) {
    var seen: Set<String> = []
    let wanted = polylines.filter { seen.insert($0.id).inserted }
    guard wanted.map(\.key) != drawn.map(\.line.key) else { return }
    map.removeOverlays(drawn.flatMap(\.overlays))
    strokes = [:]
    drawn = wanted.map { line in
      let overlays = overlays(for: line)
      return DrawnPolyline(id: line.id, line: line, overlays: overlays)
    }
    // In order, each above the one before; under roads' labels, as Apple Maps draws routes.
    for line in drawn {
      for overlay in line.overlays { map.addOverlay(overlay, level: .aboveRoads) }
    }
  }

  /// The renderer for one of this sync's overlays.
  func renderer(for overlay: MKOverlay) -> MKOverlayRenderer? {
    guard let polyline = overlay as? MKPolyline, let stroke = strokes[ObjectIdentifier(polyline)] else { return nil }
    let renderer = MKPolylineRenderer(polyline: polyline)
    renderer.strokeColor = stroke.color
    renderer.lineWidth = stroke.width
    renderer.lineCap = stroke.cap
    renderer.lineJoin = stroke.join
    renderer.lineDashPattern = stroke.dash.isEmpty ? nil : stroke.dash.map { NSNumber(value: Double($0)) }
    return renderer
  }

  /// The top line within `slop` points of the tap, if any (a line's width and border count as hit).
  func polylineId(at point: MKMapPoint, mapPointsPerPoint scale: Double, slop: Double) -> String? {
    for line in drawn.reversed() {
      let reach = (line.line.width / 2 + line.line.borderWidth + slop) * scale
      for overlay in line.overlays where overlay.distance(to: point) <= reach {
        return line.id
      }
    }
    return nil
  }

  private func overlays(for line: AppleMapPolyline) -> [MKPolyline] {
    let width = CGFloat(line.width)
    let cap = line.cap.cgLineCap
    let join = line.join.cgLineJoin
    var overlays: [MKPolyline] = []
    if line.borderWidth > 0 {
      let border = makePolyline(line.coordinates, geodesic: line.geodesic)
      strokes[ObjectIdentifier(border)] = LineStroke(
        color: UIColor(rgba: UInt32(clamping: Int64(line.borderColor))),
        width: width + CGFloat(line.borderWidth) * 2,
        dash: [],
        cap: cap,
        join: join
      )
      overlays.append(border)
    }
    let dash = line.dash.map { CGFloat($0) }
    for run in line.runs {
      let overlay = makePolyline(run.coordinates, geodesic: line.geodesic)
      strokes[ObjectIdentifier(overlay)] = LineStroke(
        color: UIColor(rgba: UInt32(clamping: Int64(run.color))),
        width: width,
        dash: dash,
        cap: cap,
        join: join
      )
      overlays.append(overlay)
    }
    return overlays
  }

  private func makePolyline(_ coordinates: [MapCoordinate], geodesic: Bool) -> MKPolyline {
    var points = coordinates.map { CLLocationCoordinate2D(latitude: $0.latitude, longitude: $0.longitude) }
    return geodesic
      ? MKGeodesicPolyline(coordinates: &points, count: points.count)
      : MKPolyline(coordinates: &points, count: points.count)
  }
}

extension AppleMapPolyline {
  /// Everything that changes how the line is drawn.
  var key: String {
    let points = coordinates.map { "\($0.latitude),\($0.longitude)" }.joined(separator: ";")
    let runs = runs.map { "\($0.color):\($0.coordinates.count)" }.joined(separator: ";")
    return "\(id)|\(points)|\(runs)|\(width)|\(dash)|\(borderColor)|\(borderWidth)|\(geodesic)|\(cap)|\(join)"
  }
}

extension AppleMapLineCap {
  var cgLineCap: CGLineCap {
    switch self {
    case .round: return .round
    case .butt: return .butt
    case .square: return .square
    }
  }
}

extension AppleMapLineJoin {
  var cgLineJoin: CGLineJoin {
    switch self {
    case .round: return .round
    case .miter: return .miter
    case .bevel: return .bevel
    }
  }
}

extension MKMultiPoint {
  /// The shortest distance from a map point to this line, in map points.
  func distance(to point: MKMapPoint) -> Double {
    let vertices = points()
    guard pointCount > 0 else { return .infinity }
    if pointCount == 1 { return hypot(vertices[0].x - point.x, vertices[0].y - point.y) }
    var best = Double.infinity
    for i in 0..<(pointCount - 1) {
      best = min(best, segmentDistance(point, vertices[i], vertices[i + 1]))
    }
    return best
  }

  private func segmentDistance(_ p: MKMapPoint, _ a: MKMapPoint, _ b: MKMapPoint) -> Double {
    let dx = b.x - a.x
    let dy = b.y - a.y
    let lengthSquared = dx * dx + dy * dy
    let t = lengthSquared == 0 ? 0 : max(0, min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / lengthSquared))
    return hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy))
  }
}
