internal import CoreLocation
internal import GoogleMaps
internal import UIKit

/// What a marker on the map stands for, kept in its `userData`.
enum MarkerTarget {
  case marker(String)
  case cluster(ClusterBubble)
}

/// A cluster bubble on the map: `count` markers merged at one zoom, at their weighted centre.
final class ClusterBubble {
  let id: String
  let count: Int
  /// Where its node sits in the index: the zoom it shows at and its place there.
  let level: Int
  let index: Int
  let coordinate: CLLocationCoordinate2D
  let marker: GMSMarker

  init(_ node: ClusterNode, level: Int, index: Int) {
    id = node.id
    count = node.count
    self.level = level
    self.index = index
    coordinate = CLLocationCoordinate2D(latitude: node.latitude, longitude: node.longitude)
    marker = GMSMarker(position: coordinate)
  }
}

/// One marker the app gave, kept by id across updates so the map moves it instead of re-adding it.
final class MarkerEntry {
  let id: String
  var coordinate: CLLocationCoordinate2D
  var icon: String?
  var selectedIcon: String?
  var isSelected = false
  let marker: GMSMarker

  init(_ spec: GoogleMapMarker) {
    id = spec.id
    coordinate = CLLocationCoordinate2D(latitude: spec.latitude, longitude: spec.longitude)
    icon = spec.icon
    selectedIcon = spec.selectedIcon
    marker = GMSMarker(position: coordinate)
  }

  /// The image it wears now.
  var imageName: String? { isSelected ? (selectedIcon ?? icon) : icon }
}

/// Keeps the map's markers in step with the app's, as the Apple Maps engine's MarkerSync does:
/// new ones added, gone ones removed, moved or re-iconed ones changed in place. With clustering
/// on, the engine merges markers itself (ClusterIndex, as MapLibre does) and swaps markers for
/// bubbles when the camera crosses a whole zoom. The selected marker wears its selected icon,
/// draws above the rest and always shows; a cluster around it still counts it.
final class MarkerSync {
  private static let markerZ: Int32 = 1
  private static let clusterZ: Int32 = 2
  private static let selectedZ: Int32 = 1000

  private weak var map: GMSMapView?
  private var entries: [String: MarkerEntry] = [:]
  private var order: [String] = []
  private var images: [String: UIImage] = [:]
  private var imageKeys: [String: String] = [:]
  private var pointImage: UIImage?
  private var pointKey = ""
  private var clustering: GoogleMapClusterStyle?
  private let bubbles = ClusterBubbles()
  private var selectedId: String?
  private var index: ClusterIndex?
  private var shownMarkers: [String: MarkerEntry] = [:]
  private var shownClusters: [String: ClusterBubble] = [:]
  private var shownLevel: Int?

  /// The map the markers go on; a new map (a new map id) takes every marker shown now.
  func attach(to map: GMSMapView) {
    self.map = map
    for entry in shownMarkers.values { entry.marker.map = map }
    for bubble in shownClusters.values { bubble.marker.map = map }
    layout(force: true)
  }

  func update(markers: [GoogleMapMarker]) {
    var wanted: [String: GoogleMapMarker] = [:]
    var order: [String] = []
    for marker in markers where wanted[marker.id] == nil {
      wanted[marker.id] = marker
      order.append(marker.id)
    }
    var moved = order != self.order
    for (id, entry) in entries where wanted[id] == nil {
      entry.marker.map = nil
      entries[id] = nil
    }
    var restyled: [MarkerEntry] = []
    for marker in wanted.values {
      guard let entry = entries[marker.id] else {
        let entry = MarkerEntry(marker)
        entry.isSelected = marker.id == selectedId
        configure(entry)
        entries[marker.id] = entry
        continue
      }
      let coordinate = CLLocationCoordinate2D(latitude: marker.latitude, longitude: marker.longitude)
      if entry.coordinate.latitude != coordinate.latitude || entry.coordinate.longitude != coordinate.longitude {
        entry.coordinate = coordinate
        entry.marker.position = coordinate
        moved = true
      }
      if entry.icon != marker.icon || entry.selectedIcon != marker.selectedIcon {
        entry.icon = marker.icon
        entry.selectedIcon = marker.selectedIcon
        restyled.append(entry)
      }
    }
    self.order = order
    if moved { rebuildIndex() }
    layout(force: moved)
    restyled.forEach(configure)
  }

  func select(_ id: String?) {
    guard id != selectedId else { return }
    let previous = selectedId.flatMap { entries[$0] }
    selectedId = id
    let next = id.flatMap { entries[$0] }
    previous?.isSelected = false
    next?.isSelected = true
    layout(force: true)
    [previous, next].compactMap { $0 }.forEach(configure)
  }

  func update(images list: [MapMarkerImage]) {
    var changed = false
    var wanted: Set<String> = []
    for image in list where !wanted.contains(image.name) {
      wanted.insert(image.name)
      guard imageKeys[image.name] != image.cacheKey else { continue }
      images[image.name] = image.render()
      imageKeys[image.name] = image.cacheKey
      changed = true
    }
    for name in imageKeys.keys where !wanted.contains(name) {
      images[name] = nil
      imageKeys[name] = nil
      changed = true
    }
    if changed { entries.values.forEach(configure) }
  }

  func update(pointImage image: MapMarkerImage) {
    guard image.cacheKey != pointKey else { return }
    pointKey = image.cacheKey
    pointImage = image.size > 0 ? image.render() : nil
    entries.values.forEach(configure)
  }

  func update(clustering style: GoogleMapClusterStyle?) {
    let previous = clustering
    clustering = style
    bubbles.setStyle(style)
    if (previous == nil) != (style == nil) || previous?.radius != style?.radius || previous?.maxZoom != style?.maxZoom {
      rebuildIndex()
      layout(force: true)
    } else {
      for bubble in shownClusters.values { bubble.marker.icon = bubbles.image(count: bubble.count) }
    }
  }

  /// The camera moved: when it crossed a whole zoom, markers and bubbles swap.
  func cameraDidMove() {
    layout(force: false)
  }

  /// The shared zoom a tap on a bubble should go to: where it splits.
  func expansionZoom(of bubble: ClusterBubble) -> Double? {
    guard let index, bubble.level <= index.maxZoom else { return nil }
    return Double(index.expansionZoom(of: bubble.index, atLevel: bubble.level))
  }

  private func rebuildIndex() {
    guard let clustering else {
      index = nil
      return
    }
    let points = order.compactMap { id in
      entries[id].map { ClusterPoint(id: id, latitude: $0.coordinate.latitude, longitude: $0.coordinate.longitude) }
    }
    index = ClusterIndex(points: points, radius: clustering.radius, maxZoom: Int(clustering.maxZoom.rounded(.down)))
  }

  /// Puts on the map what the current zoom shows: lone markers and bubbles (every marker while
  /// clustering is off), plus the selected marker. Unforced, it waits for a new whole zoom.
  private func layout(force: Bool) {
    guard let map else { return }
    var markerIds: Set<String> = []
    var clusters: [String: (ClusterNode, Int, Int)] = [:]
    var level: Int?
    if let index {
      let current = index.level(atZoom: sharedZoom(map.camera.zoom))
      guard force || current != shownLevel else { return }
      level = current
      for (position, node) in index.nodes(atZoom: Double(current)).enumerated() {
        if node.isCluster {
          clusters[node.id] = (node, current, position)
        } else {
          markerIds.insert(node.id)
        }
      }
    } else {
      markerIds = Set(entries.keys)
    }
    if let selectedId, entries[selectedId] != nil { markerIds.insert(selectedId) }

    // Only what changed leaves or joins the map, so nothing that stays flickers.
    var nextClusters: [String: ClusterBubble] = [:]
    for (id, shown) in shownClusters {
      if let (node, nodeLevel, position) = clusters[id], nodeLevel == shown.level, position == shown.index, node.count == shown.count {
        nextClusters[id] = shown
      } else {
        shown.marker.map = nil
      }
    }
    for (id, (node, nodeLevel, position)) in clusters where nextClusters[id] == nil {
      let bubble = ClusterBubble(node, level: nodeLevel, index: position)
      bubble.marker.icon = bubbles.image(count: bubble.count)
      bubble.marker.groundAnchor = CGPoint(x: 0.5, y: 0.5)
      bubble.marker.appearAnimation = .none
      bubble.marker.zIndex = Self.clusterZ
      bubble.marker.userData = MarkerTarget.cluster(bubble)
      bubble.marker.map = map
      nextClusters[id] = bubble
    }
    var nextMarkers: [String: MarkerEntry] = [:]
    for id in markerIds { nextMarkers[id] = entries[id] }
    for (id, entry) in shownMarkers where nextMarkers[id] !== entry { entry.marker.map = nil }
    for (id, entry) in nextMarkers where shownMarkers[id] !== entry { entry.marker.map = map }
    shownMarkers = nextMarkers
    shownClusters = nextClusters
    shownLevel = level
  }

  private func configure(_ entry: MarkerEntry) {
    let marker = entry.marker
    marker.icon = entry.imageName.flatMap { images[$0] } ?? pointImage
    marker.groundAnchor = CGPoint(x: 0.5, y: 0.5)
    marker.appearAnimation = .none
    marker.zIndex = entry.isSelected ? Self.selectedZ : Self.markerZ
    marker.userData = MarkerTarget.marker(entry.id)
  }
}
