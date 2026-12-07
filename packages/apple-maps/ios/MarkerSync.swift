internal import MapKit
internal import UIKit

/// A marker on the map, kept by id across updates so MapKit moves it instead of re-adding it.
final class MarkerAnnotation: NSObject, MKAnnotation {
  let id: String
  @objc dynamic var coordinate: CLLocationCoordinate2D
  var icon: String?
  var selectedIcon: String?
  var isSelected = false

  init(_ marker: AppleMapMarker) {
    id = marker.id
    coordinate = CLLocationCoordinate2D(latitude: marker.latitude, longitude: marker.longitude)
    icon = marker.icon
    selectedIcon = marker.selectedIcon
  }

  /// The image it wears now.
  var imageName: String? { isSelected ? (selectedIcon ?? icon) : icon }
}

/// A cluster bubble on the map: `count` markers merged at one zoom, at their weighted centre.
final class ClusterAnnotation: NSObject, MKAnnotation {
  let id: String
  let count: Int
  /// Where its node sits in the index: the zoom it shows at and its place there.
  let level: Int
  let index: Int
  let coordinate: CLLocationCoordinate2D

  init(_ node: ClusterNode, level: Int, index: Int) {
    id = node.id
    count = node.count
    self.level = level
    self.index = index
    coordinate = CLLocationCoordinate2D(latitude: node.latitude, longitude: node.longitude)
  }
}

/// Keeps the map's annotations in step with the markers: new ones added, gone ones removed, moved
/// or re-iconed ones changed in place. With clustering on, the engine merges markers itself, by the
/// style's radius up to its maxZoom (ClusterIndex, as MapLibre does), and swaps markers for bubbles
/// when the camera crosses a whole zoom. The selected marker wears its selected icon, draws above
/// the rest and always shows; a cluster around it still counts it.
final class MarkerSync {
  private var annotations: [String: MarkerAnnotation] = [:]
  private var order: [String] = []
  private var images: [String: UIImage] = [:]
  private var imageKeys: [String: String] = [:]
  private(set) var pointImage: UIImage?
  private var pointKey = ""
  private(set) var clustering: AppleMapClusterStyle?
  private var selectedId: String?
  /// The markers merged by the current style; nil while clustering is off.
  private var index: ClusterIndex?
  /// What is on the map now: markers by id, bubbles by id, and the zoom they were laid out for.
  private var shownMarkers: [String: MarkerAnnotation] = [:]
  private var shownClusters: [String: ClusterAnnotation] = [:]
  private var shownLevel: Int?
  /// The map's zoom now, from the hybrid view (MapKit has no zoom of its own).
  var currentZoom: () -> Double = { 0 }

  func update(markers: [AppleMapMarker], on map: MKMapView) {
    var wanted: [String: AppleMapMarker] = [:]
    var order: [String] = []
    for marker in markers where wanted[marker.id] == nil {
      wanted[marker.id] = marker
      order.append(marker.id)
    }
    var moved = order != self.order
    for id in annotations.keys where wanted[id] == nil { annotations[id] = nil }
    var restyled: [MarkerAnnotation] = []
    for marker in wanted.values {
      guard let annotation = annotations[marker.id] else {
        let annotation = MarkerAnnotation(marker)
        annotation.isSelected = marker.id == selectedId
        annotations[marker.id] = annotation
        continue
      }
      let coordinate = CLLocationCoordinate2D(latitude: marker.latitude, longitude: marker.longitude)
      if annotation.coordinate.latitude != coordinate.latitude || annotation.coordinate.longitude != coordinate.longitude {
        annotation.coordinate = coordinate
        moved = true
      }
      if annotation.icon != marker.icon || annotation.selectedIcon != marker.selectedIcon {
        annotation.icon = marker.icon
        annotation.selectedIcon = marker.selectedIcon
        restyled.append(annotation)
      }
    }
    self.order = order
    // Which markers merge depends on where they all are: a move re-clusters.
    if moved { rebuildIndex() }
    layout(on: map, force: moved)
    for annotation in restyled { refresh(annotation, on: map) }
  }

  func select(_ id: String?, on map: MKMapView) {
    let previous = selectedId.flatMap { annotations[$0] }
    selectedId = id
    let next = id.flatMap { annotations[$0] }
    previous?.isSelected = false
    next?.isSelected = true
    // The selected marker shows even inside a cluster; the one before goes back to its cluster.
    layout(on: map, force: true)
    for annotation in [previous, next].compactMap({ $0 }) { refresh(annotation, on: map) }
  }

  func update(images list: [MapMarkerImage], on map: MKMapView) {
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
    if changed { refreshAll(on: map) }
  }

  func update(pointImage image: MapMarkerImage, on map: MKMapView) {
    guard image.cacheKey != pointKey else { return }
    pointKey = image.cacheKey
    pointImage = image.size > 0 ? image.render() : nil
    refreshAll(on: map)
  }

  func update(clustering style: AppleMapClusterStyle?, on map: MKMapView) {
    let previous = clustering
    clustering = style
    // Turning it on or off, or a new radius or maxZoom, changes which markers merge.
    if (previous == nil) != (style == nil) || previous?.radius != style?.radius || previous?.maxZoom != style?.maxZoom {
      rebuildIndex()
      layout(on: map, force: true)
    } else {
      for cluster in shownClusters.values {
        (map.view(for: cluster) as? ClusterAnnotationView)?.configure(cluster, style: style)
      }
    }
  }

  /// The camera moved: when it crossed a whole zoom, markers and bubbles swap.
  func cameraDidMove(on map: MKMapView) {
    layout(on: map, force: false)
  }

  /// The zoom a tap on a bubble should go to: where it splits.
  func expansionZoom(of cluster: ClusterAnnotation) -> Double? {
    guard let index, cluster.level <= index.maxZoom else { return nil }
    return Double(index.expansionZoom(of: cluster.index, atLevel: cluster.level))
  }

  /// The image an annotation wears: its icon's, or the point image.
  func image(for annotation: MarkerAnnotation) -> UIImage? {
    annotation.imageName.flatMap { images[$0] } ?? pointImage
  }

  /// The id of the marker an annotation stands for.
  func markerId(of annotation: MKAnnotation) -> String? {
    (annotation as? MarkerAnnotation)?.id
  }

  private func rebuildIndex() {
    guard let clustering else {
      index = nil
      return
    }
    let points = order.compactMap { id in
      annotations[id].map { ClusterPoint(id: id, latitude: $0.coordinate.latitude, longitude: $0.coordinate.longitude) }
    }
    index = ClusterIndex(points: points, radius: clustering.radius, maxZoom: Int(clustering.maxZoom.rounded(.down)))
  }

  /// Puts on the map what the current zoom shows: lone markers and bubbles (every marker while
  /// clustering is off), plus the selected marker. Unforced, it waits for a new whole zoom.
  private func layout(on map: MKMapView, force: Bool) {
    var markerIds: Set<String> = []
    var clusters: [String: ClusterAnnotation] = [:]
    var level: Int?
    if let index {
      let current = index.level(atZoom: currentZoom())
      guard force || current != shownLevel else { return }
      level = current
      for (position, node) in index.nodes(atZoom: Double(current)).enumerated() {
        if node.isCluster {
          clusters[node.id] = ClusterAnnotation(node, level: current, index: position)
        } else {
          markerIds.insert(node.id)
        }
      }
    } else {
      markerIds = Set(annotations.keys)
    }
    if let selectedId, annotations[selectedId] != nil { markerIds.insert(selectedId) }

    // Only what changed leaves or joins the map, so nothing that stays flickers. A bubble stays
    // while its id, place in the index and count do; a marker while it is the same annotation.
    var keptClusters: [String: ClusterAnnotation] = [:]
    var goneClusters: [ClusterAnnotation] = []
    for (id, shown) in shownClusters {
      if let wanted = clusters[id], wanted.level == shown.level, wanted.index == shown.index, wanted.count == shown.count {
        keptClusters[id] = shown
      } else {
        goneClusters.append(shown)
      }
    }
    let newClusters = clusters.filter { keptClusters[$0.key] == nil }.map(\.value)
    var nextMarkers: [String: MarkerAnnotation] = [:]
    for id in markerIds { nextMarkers[id] = annotations[id] }
    let goneMarkers = shownMarkers.filter { nextMarkers[$0.key] !== $0.value }.map(\.value)
    let newMarkers = nextMarkers.filter { shownMarkers[$0.key] !== $0.value }.map(\.value)
    map.removeAnnotations(goneClusters as [MKAnnotation] + goneMarkers)
    map.addAnnotations(newMarkers as [MKAnnotation] + newClusters)
    shownMarkers = nextMarkers
    shownClusters = keptClusters.merging(newClusters.map { ($0.id, $0) }) { kept, _ in kept }
    shownLevel = level
  }

  private func refresh(_ annotation: MarkerAnnotation, on map: MKMapView) {
    (map.view(for: annotation) as? MarkerAnnotationView)?.configure(annotation, sync: self)
  }

  private func refreshAll(on map: MKMapView) {
    for annotation in annotations.values { refresh(annotation, on: map) }
  }
}

extension MapMarkerImage {
  /// Everything that changes how the image looks.
  var cacheKey: String {
    "\(shape)|\(size)|\(fillColor)|\(borderColor)|\(borderWidth)|\(sfSymbol ?? "")|\(glyphColor)"
  }
}
