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

/// Keeps the map's annotations in step with the markers: new ones added, gone ones removed, moved
/// or re-iconed ones changed in place. The selected marker wears its selected icon, draws above the
/// rest and never clusters; picking another re-adds just the two markers whose look changed.
final class MarkerSync {
  private var annotations: [String: MarkerAnnotation] = [:]
  private var images: [String: UIImage] = [:]
  private var imageKeys: [String: String] = [:]
  private(set) var pointImage: UIImage?
  private var pointKey = ""
  private(set) var clustering: AppleMapClusterStyle?
  private var selectedId: String?

  func update(markers: [AppleMapMarker], on map: MKMapView) {
    var wanted: [String: AppleMapMarker] = [:]
    for marker in markers where wanted[marker.id] == nil { wanted[marker.id] = marker }
    let gone = annotations.values.filter { wanted[$0.id] == nil }
    map.removeAnnotations(gone)
    for annotation in gone { annotations[annotation.id] = nil }
    var added: [MarkerAnnotation] = []
    var restyled: [MarkerAnnotation] = []
    for marker in wanted.values {
      guard let annotation = annotations[marker.id] else {
        let annotation = MarkerAnnotation(marker)
        annotation.isSelected = marker.id == selectedId
        annotations[marker.id] = annotation
        added.append(annotation)
        continue
      }
      let coordinate = CLLocationCoordinate2D(latitude: marker.latitude, longitude: marker.longitude)
      if annotation.coordinate.latitude != coordinate.latitude || annotation.coordinate.longitude != coordinate.longitude {
        annotation.coordinate = coordinate
      }
      if annotation.icon != marker.icon || annotation.selectedIcon != marker.selectedIcon {
        annotation.icon = marker.icon
        annotation.selectedIcon = marker.selectedIcon
        restyled.append(annotation)
      }
    }
    map.addAnnotations(added)
    for annotation in restyled { refresh(annotation, on: map) }
  }

  func select(_ id: String?, on map: MKMapView) {
    let previous = selectedId.flatMap { annotations[$0] }
    selectedId = id
    let next = id.flatMap { annotations[$0] }
    previous?.isSelected = false
    next?.isSelected = true
    // Re-added, not restyled: whether a marker clusters is only read when MapKit places it.
    let changed = [previous, next].compactMap { $0 }
    map.removeAnnotations(changed)
    map.addAnnotations(changed)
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
    let wasOn = clustering != nil
    clustering = style
    // On or off changes where every marker goes: place them all again. A new look redraws bubbles.
    if wasOn != (style != nil) {
      let all = Array(annotations.values)
      map.removeAnnotations(all)
      map.addAnnotations(all)
    } else {
      for cluster in map.annotations.compactMap({ $0 as? MKClusterAnnotation }) {
        (map.view(for: cluster) as? ClusterAnnotationView)?.configure(cluster, style: style)
      }
    }
  }

  /// The image an annotation wears: its icon's, or the point image.
  func image(for annotation: MarkerAnnotation) -> UIImage? {
    annotation.imageName.flatMap { images[$0] } ?? pointImage
  }

  /// The id of the marker an annotation stands for.
  func markerId(of annotation: MKAnnotation) -> String? {
    (annotation as? MarkerAnnotation)?.id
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
