internal import MapLibre
internal import UIKit

/// A single tap on the map: a marker fires onMarkerPress, a cluster zooms in to where it splits, a
/// line or shape fires its press, anywhere else fires onMapPress. Waits for the map's own double-tap to fail, so a double-tap
/// zooms without also picking.
final class MapTapHandler: NSObject {
  private weak var owner: HybridNativeMapView?
  /// Points around the finger that still count as a hit on a marker.
  private let slop: CGFloat = 12

  init(owner: HybridNativeMapView) {
    self.owner = owner
  }

  func attach(to mapView: MLNMapView) {
    let tap = UITapGestureRecognizer(target: self, action: #selector(handleTap(_:)))
    for recognizer in mapView.gestureRecognizers ?? [] {
      if let double = recognizer as? UITapGestureRecognizer, double.numberOfTapsRequired == 2 {
        tap.require(toFail: double)
      }
    }
    mapView.addGestureRecognizer(tap)
  }

  @objc private func handleTap(_ recognizer: UITapGestureRecognizer) {
    guard recognizer.state == .ended, let owner, let mapView = recognizer.view as? MLNMapView else { return }
    let point = recognizer.location(in: mapView)
    let area = CGRect(x: point.x - slop, y: point.y - slop, width: slop * 2, height: slop * 2)
    // Pressable layers come top first: the first layer with a hit is the one drawn on top.
    for layer in owner.pressableLayerIds {
      let hits = mapView.visibleFeatures(in: area, styleLayerIdentifiers: [layer])
      if let markerId = hits.lazy.compactMap({ $0.attribute(forKey: "markerId") as? String }).first {
        owner.didTap(markerId: markerId)
        return
      }
      if let cluster = hits.lazy.compactMap({ $0 as? MLNPointFeatureCluster }).first {
        zoom(into: cluster, on: mapView)
        return
      }
      if let polylineId = hits.lazy.compactMap({ $0.attribute(forKey: "polylineId") as? String }).first {
        owner.didTap(polylineId: polylineId)
        return
      }
      if let polygonId = hits.lazy.compactMap({ $0.attribute(forKey: "polygonId") as? String }).first {
        owner.didTap(polygonId: polygonId)
        return
      }
    }
    owner.didTap(coordinate: mapView.convert(point, toCoordinateFrom: mapView))
  }

  private func zoom(into cluster: MLNPointFeatureCluster, on mapView: MLNMapView) {
    let sources = mapView.style?.sources.compactMap { $0 as? MLNShapeSource } ?? []
    let expansion = sources.map { $0.zoomLevel(forExpanding: cluster) }.filter { $0.isFinite && $0 > mapView.zoomLevel }.min()
    mapView.setCenter(cluster.coordinate, zoomLevel: expansion ?? mapView.zoomLevel + 2, animated: true)
  }
}
