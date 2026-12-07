internal import CoreLocation
internal import GoogleMaps
internal import UIKit

/// Draw order. Google draws every marker above every shape; among shapes a higher z draws on top.
/// Polygons sit under polylines, each list in its order, and a line's border just under the line
/// (the same order as the Android engine).
private let polygonZ: Int32 = 0
private let polylineZ: Int32 = 100_000

/// What a line or shape on the map stands for, kept in its `userData`.
enum OverlayTarget {
  case polyline(String)
  case polygon(String)
}

private func path(_ coordinates: [MapCoordinate]) -> GMSMutablePath {
  let path = GMSMutablePath()
  for coordinate in coordinates { path.add(CLLocationCoordinate2D(latitude: coordinate.latitude, longitude: coordinate.longitude)) }
  return path
}

/// A stroke's dash (on and off lengths in points, an on length of 0 a round dot) as one tile of a
/// texture stamp: Google repeats it along the line at screen size, so dashes keep their length at
/// every zoom, as Android's stroke patterns do. The tile is as wide as the line and runs along it.
enum DashStamp {
  private static var cache: [String: UIImage] = [:]

  static func style(color: UIColor, width: CGFloat, dash: [Double]) -> GMSStrokeStyle {
    let image = tile(color: color, width: width, dash: dash)
    return GMSStrokeStyle.transparentStroke(withStamp: GMSTextureStyle(image: image))
  }

  private static func tile(color: UIColor, width: CGFloat, dash: [Double]) -> UIImage {
    let lengths = dash.count % 2 == 0 ? dash : dash + dash
    let key = "\(color)|\(width)|\(lengths)"
    if let image = cache[key] { return image }
    let side = max(width, 1)
    var runs: [(on: CGFloat, off: CGFloat)] = []
    for pair in stride(from: 0, to: lengths.count, by: 2) {
      runs.append((CGFloat(lengths[pair]), CGFloat(lengths[pair + 1])))
    }
    // A dot is a circle as wide as the line; the gap after it starts at its far edge.
    let total = runs.reduce(CGFloat(0)) { $0 + ($1.on <= 0 ? side : $1.on) + $1.off }
    let image = UIGraphicsImageRenderer(size: CGSize(width: side, height: max(total, 1))).image { _ in
      color.setFill()
      var y: CGFloat = 0
      for run in runs {
        if run.on <= 0 {
          UIBezierPath(ovalIn: CGRect(x: 0, y: y, width: side, height: side)).fill()
          y += side
        } else {
          UIBezierPath(rect: CGRect(x: 0, y: y, width: side, height: run.on)).fill()
          y += run.on
        }
        y += run.off
      }
    }
    cache[key] = image
    return image
  }
}

/// The polylines, by id: a line already drawn is updated in place. A border is a wider solid line
/// under the line; a line with several colours is one line with a colour span per run. Both parts
/// are tappable and carry the line's id. Caps and joins are Google's own on iOS (it has no options).
final class PolylineSync {
  private final class Drawn {
    let line: GMSPolyline
    var border: GMSPolyline?
    init(line: GMSPolyline) { self.line = line }
  }

  private var drawn: [String: Drawn] = [:]

  func update(_ lines: [GoogleMapPolyline], on map: GMSMapView?) {
    var keep: Set<String> = []
    for (position, spec) in lines.enumerated() where spec.coordinates.count >= 2 && !keep.contains(spec.id) {
      keep.insert(spec.id)
      let linePath = path(spec.coordinates)
      let z = polylineZ + Int32(position) * 2
      let entry = drawn[spec.id] ?? Drawn(line: GMSPolyline())
      drawn[spec.id] = entry
      let line = entry.line
      line.path = linePath
      line.strokeWidth = CGFloat(spec.width)
      line.geodesic = spec.geodesic
      line.isTappable = true
      line.userData = OverlayTarget.polyline(spec.id)
      line.zIndex = z + 1
      applyStyle(line, spec)
      line.map = map
      entry.border = border(entry.border, spec, linePath, z, map)
    }
    for (id, entry) in drawn where !keep.contains(id) {
      entry.line.map = nil
      entry.border?.map = nil
      drawn[id] = nil
    }
  }

  /// Every line on a new map (a new map id).
  func attach(to map: GMSMapView) {
    for entry in drawn.values {
      entry.line.map = map
      entry.border?.map = map
    }
  }

  private func applyStyle(_ line: GMSPolyline, _ spec: GoogleMapPolyline) {
    let colors = spec.runs.map { UIColor(specColor: $0.color) }
    let first = colors.first ?? .clear
    if spec.dash.isEmpty {
      line.strokeColor = first
      line.spans = spec.runs.count > 1
        ? zip(spec.runs, colors).map { run, color in GMSStyleSpan(style: .solidColor(color), segments: Double(run.coordinates.count - 1)) }
        : nil
      return
    }
    let width = CGFloat(spec.width)
    let runs = spec.runs.isEmpty ? [] : Array(zip(spec.runs, colors))
    line.strokeColor = .clear
    line.spans = runs.isEmpty
      ? [GMSStyleSpan(style: DashStamp.style(color: first, width: width, dash: spec.dash))]
      : runs.map { run, color in
        GMSStyleSpan(style: DashStamp.style(color: color, width: width, dash: spec.dash), segments: Double(max(run.coordinates.count - 1, 1)))
      }
  }

  private func border(_ current: GMSPolyline?, _ spec: GoogleMapPolyline, _ linePath: GMSPath, _ z: Int32, _ map: GMSMapView?) -> GMSPolyline? {
    guard spec.borderWidth > 0 else {
      current?.map = nil
      return nil
    }
    let border = current ?? GMSPolyline()
    border.path = linePath
    border.strokeWidth = CGFloat(spec.width + spec.borderWidth * 2)
    border.strokeColor = UIColor(specColor: spec.borderColor)
    border.geodesic = spec.geodesic
    border.isTappable = true
    border.userData = OverlayTarget.polyline(spec.id)
    border.zIndex = z
    border.map = map
    return border
  }
}

/// The polygons, by id, updated in place: the outer ring, its holes, a fill (its opacity already
/// in the colour) and an outline. A dashed outline is drawn as dashed lines on the rings (Google's
/// polygons have no stroke pattern on iOS). Pressable only while the app listens for polygon taps.
/// Google's own polygon taps count a tap in a hole as the polygon, so the view finds the polygon
/// under a map tap itself (`polygon(at:)`), the way the Apple Maps engine does.
final class PolygonSync {
  private final class Drawn {
    let shape = GMSPolygon()
    var outlines: [GMSPolyline] = []
  }

  private var drawn: [String: Drawn] = [:]
  private var pressable = false

  func update(_ shapes: [GoogleMapPolygon], on map: GMSMapView?) {
    var keep: Set<String> = []
    for (position, spec) in shapes.enumerated() where spec.outer.coordinates.count >= 3 && !keep.contains(spec.id) {
      keep.insert(spec.id)
      let entry = drawn[spec.id] ?? Drawn()
      drawn[spec.id] = entry
      let shape = entry.shape
      let holes = spec.holes.filter { $0.coordinates.count >= 3 }
      shape.path = path(spec.outer.coordinates)
      shape.holes = holes.map { path($0.coordinates) }
      shape.fillColor = UIColor(specColor: spec.fillColor)
      shape.zIndex = polygonZ + Int32(position)
      shape.userData = OverlayTarget.polygon(spec.id)
      let dashed = !spec.strokeDash.isEmpty && spec.strokeWidth > 0
      shape.strokeWidth = dashed ? 0 : CGFloat(spec.strokeWidth)
      shape.strokeColor = UIColor(specColor: spec.strokeColor)
      shape.map = map
      entry.outlines.forEach { $0.map = nil }
      entry.outlines = dashed ? ([spec.outer] + holes).map { ring in
        let outline = GMSPolyline(path: path(ring.coordinates + ring.coordinates.prefix(1)))
        outline.strokeWidth = CGFloat(spec.strokeWidth)
        outline.spans = [GMSStyleSpan(style: DashStamp.style(color: UIColor(specColor: spec.strokeColor), width: CGFloat(spec.strokeWidth), dash: spec.strokeDash))]
        outline.strokeColor = .clear
        outline.zIndex = shape.zIndex
        outline.userData = OverlayTarget.polygon(spec.id)
        outline.isTappable = pressable
        outline.map = map
        return outline
      } : []
    }
    for (id, entry) in drawn where !keep.contains(id) {
      entry.shape.map = nil
      entry.outlines.forEach { $0.map = nil }
      drawn[id] = nil
    }
  }

  func setPressable(_ on: Bool) {
    pressable = on
    for entry in drawn.values { entry.outlines.forEach { $0.isTappable = on } }
  }

  /// The id of the topmost pressable polygon whose area (its outer ring minus its holes) holds a
  /// point, or `nil` when there is none.
  func polygon(at point: CLLocationCoordinate2D) -> String? {
    guard pressable else { return nil }
    let hit = drawn.filter { _, entry in
      guard let outer = entry.shape.path, GMSGeometryContainsLocation(point, outer, false) else { return false }
      return !(entry.shape.holes ?? []).contains { GMSGeometryContainsLocation(point, $0, false) }
    }
    return hit.max { $0.value.shape.zIndex < $1.value.shape.zIndex }?.key
  }

  /// Every shape on a new map (a new map id).
  func attach(to map: GMSMapView) {
    for entry in drawn.values {
      entry.shape.map = map
      entry.outlines.forEach { $0.map = map }
    }
  }
}
