// Checks ClusterIndex without MapKit or a device. `pnpm --filter @gugell/nitro-ui-maps-apple-maps check:native`
// compiles it with ios/ClusterIndex.swift and runs it (macOS, or any machine with a Swift toolchain).
internal import Foundation

var failures = 0
func check(_ condition: Bool, _ message: String) {
  if !condition {
    failures += 1
    print("FAIL: \(message)")
  }
}

// Two markers 20 m apart in Vienna, one 3 km away.
let points = [
  ClusterPoint(id: "a", latitude: 48.2082, longitude: 16.3738),
  ClusterPoint(id: "b", latitude: 48.20835, longitude: 16.37395),
  ClusterPoint(id: "c", latitude: 48.2300, longitude: 16.4000),
]
let index = ClusterIndex(points: points, radius: 50, maxZoom: 14)

// Zoomed out, all three merge into one bubble at their weighted centre.
let far = index.nodes(atZoom: 8.4)
check(far.count == 1 && far[0].count == 3 && far[0].isCluster, "zoom 8: one cluster of 3, got \(far.map { ($0.id, $0.count) })")
check(abs(far[0].latitude - 48.2155) < 0.001, "zoom 8: centre between the three, got \(far[0].latitude)")

// At the city, the far one stands alone and the close pair is still one bubble.
let city = index.nodes(atZoom: 13.9)
check(city.count == 2, "zoom 13: a pair and a lone marker, got \(city.map { ($0.id, $0.count) })")
check(city.contains { $0.isCluster && $0.count == 2 }, "zoom 13: the close pair is a cluster")
check(city.contains { !$0.isCluster && $0.id == "c" }, "zoom 13: c stands alone")

// Above maxZoom every marker shows, however close.
check(index.nodes(atZoom: 15).allSatisfy { !$0.isCluster } && index.nodes(atZoom: 15).count == 3, "above maxZoom: every marker alone")
check(index.level(atZoom: 22) == 15 && index.level(atZoom: -1) == 0, "levels clamp to 0 ... maxZoom + 1")
check(index.level(atZoom: 11.9998) == 12 && index.level(atZoom: 11.99) == 11, "a zoom a hair under 12 is 12 (MapKit measures 11.9998), 11.99 is 11")

// A tap on the zoom-8 bubble zooms to where it first splits; the pair splits only past maxZoom.
let farLevel = index.level(atZoom: 8.4)
let split = index.expansionZoom(of: 0, atLevel: farLevel)
check(split > 8 && split <= 15, "expansion of the zoom-8 cluster is past 8, got \(split)")
check(index.nodes(atZoom: Double(split)).count > 1, "at the expansion zoom the cluster has split")
check(index.nodes(atZoom: Double(split - 1)).count == 1, "one zoom before it, it hasn't")
let pair = city.firstIndex { $0.isCluster }!
check(index.expansionZoom(of: pair, atLevel: 13) == 15, "the close pair splits past maxZoom 14, at 15")
check(Set(index.points(of: pair, atLevel: 13)) == [0, 1], "the pair stands for a and b")

// A bigger radius merges more: at zoom 13 a 2000-point radius takes in all three.
let wide = ClusterIndex(points: points, radius: 2000, maxZoom: 14)
check(wide.nodes(atZoom: 13).count == 1, "radius 2000 merges all three at zoom 13")
// maxZoom 0: only zoom 0 clusters.
check(ClusterIndex(points: points, radius: 50, maxZoom: 0).nodes(atZoom: 3).count == 3, "maxZoom 0: from zoom 1 every marker shows")
// No markers, no nodes.
check(ClusterIndex(points: [], radius: 50, maxZoom: 14).nodes(atZoom: 5).isEmpty, "no markers: nothing to draw")

// 2,000 markers in a city: built fast enough to redo on every marker change.
var many: [ClusterPoint] = []
for i in 0..<2000 {
  many.append(ClusterPoint(id: "m\(i)", latitude: 48.15 + Double(i % 50) * 0.002, longitude: 16.30 + Double(i / 50) * 0.003))
}
let start = Date()
let big = ClusterIndex(points: many, radius: 50, maxZoom: 14)
let elapsed = Date().timeIntervalSince(start)
check(big.nodes(atZoom: 20).count == 2000, "2,000 markers all alone above maxZoom")
check(big.nodes(atZoom: 10).reduce(0) { $0 + $1.count } == 2000, "every marker counted once at zoom 10")
check(elapsed < 0.5, "2,000 markers index in under 0.5 s, took \(elapsed)")

if failures > 0 {
  print("\(failures) failed")
  exit(1)
}
print("ClusterIndex: all checks passed (2,000 markers in \(Int(elapsed * 1000)) ms)")
