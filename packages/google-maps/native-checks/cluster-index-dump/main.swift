// Prints every node at every zoom of the markers ClusterIndexCheck.kt dumps, in the same format, so
// check.sh can prove ios/ClusterIndex.swift and ClusterIndex.kt merge the same way.
internal import Foundation

let points = (0..<600).map { i -> ClusterPoint in
  let pile = i % 7 == 0
  return ClusterPoint(
    id: "m\(i)",
    latitude: pile ? 48.2082 : 48.12 + Double(i * 37 % 101) * 0.0021,
    longitude: pile ? 16.3738 : 16.25 + Double(i * 53 % 97) * 0.0031
  )
}
let index = ClusterIndex(points: points, radius: 60, maxZoom: 14)
for zoom in 0...16 {
  for node in index.nodes(atZoom: Double(zoom)) {
    print("\(zoom) \(node.id) \(node.count) \(String(format: "%.6f", node.latitude)) \(String(format: "%.6f", node.longitude))")
  }
}
