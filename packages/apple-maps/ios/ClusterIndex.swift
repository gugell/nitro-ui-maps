internal import Foundation

/// A point to cluster: its id and where it sits on the zoom-0 world (512 points wide, Web Mercator),
/// the world the shared zoom counts on.
struct ClusterPoint {
  let id: String
  let x: Double
  let y: Double

  init(id: String, latitude: Double, longitude: Double) {
    self.id = id
    x = (longitude + 180) / 360 * worldSize
    let sine = sin(min(max(latitude, -85.05112878), 85.05112878) * .pi / 180)
    y = (0.5 - log((1 + sine) / (1 - sine)) / (4 * .pi)) * worldSize
  }
}

/// One thing to draw at a zoom: a lone point, or a cluster of `count` points around (x, y).
struct ClusterNode {
  /// The point's id, or a cluster id that is unique at its zoom.
  let id: String
  let x: Double
  let y: Double
  let count: Int
  /// The lone point's index in the points, nil for a cluster.
  let point: Int?
  /// The nodes one zoom in that this one merged (indices into that zoom's nodes); empty for a point.
  let children: [Int]

  var isCluster: Bool { point == nil }

  var latitude: Double { atan(sinh(.pi * (1 - 2 * y / worldSize))) * 180 / .pi }
  var longitude: Double { x / worldSize * 360 - 180 }
}

/// The width of the zoom-0 world in points.
let worldSize = 512.0

/// Markers merged the way MapLibre's clustered sources merge them (supercluster): at each whole
/// zoom up to `maxZoom`, every node takes in the nodes within `radius` screen points of it, from
/// the deepest zoom up, so a cluster at one zoom is made of the nodes one zoom in. Above `maxZoom`
/// every point stands alone.
struct ClusterIndex {
  let maxZoom: Int
  /// Nodes by zoom, 0 through maxZoom + 1 (the lone points).
  private let levels: [[ClusterNode]]

  init(points: [ClusterPoint], radius: Double, maxZoom: Int) {
    self.maxZoom = max(0, maxZoom)
    var levels = [[ClusterNode]](repeating: [], count: self.maxZoom + 2)
    levels[self.maxZoom + 1] = points.enumerated().map { index, point in
      ClusterNode(id: point.id, x: point.x, y: point.y, count: 1, point: index, children: [])
    }
    for zoom in stride(from: self.maxZoom, through: 0, by: -1) {
      levels[zoom] = Self.merge(levels[zoom + 1], within: radius / pow(2, Double(zoom)), zoom: zoom)
    }
    self.levels = levels
  }

  /// What shows at a camera zoom: the nodes of its whole zoom (MapLibre clusters by tile zoom).
  func nodes(atZoom zoom: Double) -> [ClusterNode] {
    levels[level(atZoom: zoom)]
  }

  /// The whole zoom whose nodes show at a camera zoom. A zoom a hair under a whole one counts as
  /// it: MapKit has no zoom, and one measured off its camera lands at 11.9998 for 12.
  func level(atZoom zoom: Double) -> Int {
    guard zoom.isFinite else { return maxZoom + 1 }
    return min(max(Int(floor(zoom + Self.zoomTolerance)), 0), maxZoom + 1)
  }

  static let zoomTolerance = 0.001

  /// The zoom at which a cluster shown at `level` splits into more than one node (supercluster's
  /// expansion zoom), so a tap can zoom just far enough to open it.
  func expansionZoom(of index: Int, atLevel level: Int) -> Int {
    var zoom = level
    var node = levels[level][index]
    while zoom <= maxZoom {
      zoom += 1
      guard node.children.count == 1 else { break }
      node = levels[zoom][node.children[0]]
    }
    return zoom
  }

  /// The points a node stands for, as indices into the points.
  func points(of index: Int, atLevel level: Int) -> [Int] {
    let node = levels[level][index]
    if let point = node.point { return [point] }
    return node.children.flatMap { points(of: $0, atLevel: level + 1) }
  }

  /// One zoom's nodes: each node not yet taken takes every untaken node within `radius` (in
  /// zoom-0 points) into a cluster at their weighted centre; a node with no neighbour carries over.
  private static func merge(_ nodes: [ClusterNode], within radius: Double, zoom: Int) -> [ClusterNode] {
    var grid: [Cell: [Int]] = [:]
    for (index, node) in nodes.enumerated() {
      grid[Cell(node, size: radius), default: []].append(index)
    }
    var taken = [Bool](repeating: false, count: nodes.count)
    var merged: [ClusterNode] = []
    merged.reserveCapacity(nodes.count)
    let squared = radius * radius
    for (index, node) in nodes.enumerated() where !taken[index] {
      taken[index] = true
      var members = [index]
      let cell = Cell(node, size: radius)
      for dx in -1...1 {
        for dy in -1...1 {
          for other in grid[Cell(x: cell.x + dx, y: cell.y + dy)] ?? [] where !taken[other] {
            let candidate = nodes[other]
            let ex = candidate.x - node.x
            let ey = candidate.y - node.y
            if ex * ex + ey * ey <= squared {
              taken[other] = true
              members.append(other)
            }
          }
        }
      }
      guard members.count > 1 else {
        merged.append(ClusterNode(id: node.id, x: node.x, y: node.y, count: node.count, point: node.point, children: [index]))
        continue
      }
      var count = 0
      var x = 0.0
      var y = 0.0
      for member in members {
        let other = nodes[member]
        count += other.count
        x += other.x * Double(other.count)
        y += other.y * Double(other.count)
      }
      merged.append(ClusterNode(
        id: "cluster:\(zoom):\(nodes[members[0]].id)",
        x: x / Double(count),
        y: y / Double(count),
        count: count,
        point: nil,
        children: members
      ))
    }
    return merged
  }

  /// A square of the grid the neighbour search buckets nodes into, one radius wide.
  private struct Cell: Hashable {
    let x: Int
    let y: Int

    init(x: Int, y: Int) {
      self.x = x
      self.y = y
    }

    init(_ node: ClusterNode, size: Double) {
      x = Int(floor(node.x / size))
      y = Int(floor(node.y / size))
    }
  }
}
