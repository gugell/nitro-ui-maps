internal import MapKit
internal import UIKit

/// MKMapView's delegate, forwarding to the hybrid view it belongs to (held weakly: the hybrid view
/// owns the map, the map holds its delegate weakly, the hybrid view keeps this proxy).
final class MapDelegateProxy: NSObject, MKMapViewDelegate {
  private weak var owner: HybridNativeAppleMapView?
  private var gestureMove = false

  init(owner: HybridNativeAppleMapView) {
    self.owner = owner
  }

  func mapView(_ mapView: MKMapView, viewFor annotation: MKAnnotation) -> MKAnnotationView? {
    guard let owner else { return nil }
    switch annotation {
    case let marker as MarkerAnnotation:
      let view = mapView.dequeueReusableAnnotationView(withIdentifier: MarkerAnnotationView.reuseIdentifier, for: marker)
      (view as? MarkerAnnotationView)?.configure(marker, sync: owner.markerSync)
      return view
    case let cluster as MKClusterAnnotation:
      let view = mapView.dequeueReusableAnnotationView(withIdentifier: ClusterAnnotationView.reuseIdentifier, for: cluster)
      (view as? ClusterAnnotationView)?.configure(cluster, style: owner.markerSync.clustering)
      return view
    default:
      // The user's location: MapKit's own dot.
      return nil
    }
  }

  func mapView(_ mapView: MKMapView, rendererFor overlay: MKOverlay) -> MKOverlayRenderer {
    owner?.polylineSync.renderer(for: overlay) ?? owner?.polygonSync.renderer(for: overlay) ?? MKOverlayRenderer(overlay: overlay)
  }

  /// Selection belongs to the app (`selectedMarkerId`): a tap reports the marker and MapKit's own
  /// selection is dropped at once. A cluster zooms in to show its markers.
  func mapView(_ mapView: MKMapView, didSelect annotation: MKAnnotation) {
    mapView.deselectAnnotation(annotation, animated: false)
    if let cluster = annotation as? MKClusterAnnotation {
      zoom(mapView, toMembersOf: cluster)
    } else if let id = owner?.markerSync.markerId(of: annotation) {
      owner?.didTap(markerId: id)
    }
  }

  /// Fits the cluster's markers, but zooms in at most `maxClusterZoomSteps` levels: markers a few
  /// metres apart would otherwise land the map at street level for a cluster that splits much sooner.
  private func zoom(_ mapView: MKMapView, toMembersOf cluster: MKClusterAnnotation) {
    let points = cluster.memberAnnotations.map { MKMapPoint($0.coordinate) }
    guard let first = points.first else { return }
    var rect = points.dropFirst().reduce(MKMapRect(origin: first, size: MKMapSize())) {
      $0.union(MKMapRect(origin: $1, size: MKMapSize()))
    }
    let scale = pow(2.0, Self.maxClusterZoomSteps)
    let minWidth = mapView.visibleMapRect.width / scale
    let minHeight = mapView.visibleMapRect.height / scale
    rect = rect.insetBy(dx: -max(0, minWidth - rect.width) / 2, dy: -max(0, minHeight - rect.height) / 2)
    let padding = Self.clusterFitPadding
    mapView.setVisibleMapRect(rect, edgePadding: UIEdgeInsets(top: padding, left: padding, bottom: padding, right: padding), animated: true)
  }

  private static let maxClusterZoomSteps = 3.0
  private static let clusterFitPadding: CGFloat = 48

  func mapView(_ mapView: MKMapView, regionWillChangeAnimated animated: Bool) {
    // A gesture in progress is what moved it: MapKit doesn't say, its recognizers do.
    let recognizers = (mapView as? LaidOutMapView)?.mapGestureRecognizers ?? []
    gestureMove = recognizers.contains { $0.state == .began || $0.state == .changed }
  }

  func mapView(_ mapView: MKMapView, regionDidChangeAnimated animated: Bool) {
    owner?.cameraDidSettle(userInitiated: gestureMove)
    gestureMove = false
  }

  func mapView(_ mapView: MKMapView, didUpdate userLocation: MKUserLocation) {
    guard let location = userLocation.location else { return }
    owner?.userLocationDidUpdate(location)
  }

  func mapView(_ mapView: MKMapView, didFailToLocateUserWithError error: Error) {
    owner?.userLocationDidFail()
  }
}
