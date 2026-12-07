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
    case let cluster as ClusterAnnotation:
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
  /// selection is dropped at once. A cluster zooms in to where it splits, as MapLibre's does.
  func mapView(_ mapView: MKMapView, didSelect annotation: MKAnnotation) {
    mapView.deselectAnnotation(annotation, animated: false)
    if let cluster = annotation as? ClusterAnnotation {
      owner?.zoomIn(to: cluster)
    } else if let id = owner?.markerSync.markerId(of: annotation) {
      owner?.didTap(markerId: id)
    }
  }

  func mapView(_ mapView: MKMapView, regionWillChangeAnimated animated: Bool) {
    // A gesture in progress is what moved it: MapKit doesn't say, its recognizers do.
    let recognizers = (mapView as? LaidOutMapView)?.mapGestureRecognizers ?? []
    gestureMove = recognizers.contains { $0.state == .began || $0.state == .changed }
  }

  /// Every frame of a move: markers and bubbles swap as the camera crosses a whole zoom, mid-pinch too.
  func mapViewDidChangeVisibleRegion(_ mapView: MKMapView) {
    owner?.markerSync.cameraDidMove(on: mapView)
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
