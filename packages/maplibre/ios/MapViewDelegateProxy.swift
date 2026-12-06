internal import MapLibre
internal import UIKit

/// MLNMapView's delegate, forwarding to the hybrid view it belongs to (held weakly: the hybrid
/// view owns the map, the map holds its delegate weakly, the hybrid view keeps this proxy).
final class MapViewDelegateProxy: NSObject, MLNMapViewDelegate {
  private weak var owner: HybridNativeMapView?

  init(owner: HybridNativeMapView) {
    self.owner = owner
  }

  func mapView(_ mapView: MLNMapView, didFinishLoading style: MLNStyle) {
    owner?.styleDidLoad(style)
  }

  func mapView(_ mapView: MLNMapView, regionDidChangeWith reason: MLNCameraChangeReason, animated: Bool) {
    owner?.cameraDidSettle(userInitiated: reason.isGesture)
  }

  func mapView(_ mapView: MLNMapView, didUpdate userLocation: MLNUserLocation?) {
    guard let location = userLocation?.location else { return }
    owner?.userLocationDidUpdate(location)
  }

  func mapView(_ mapView: MLNMapView, didFailToLocateUserWithError error: Error) {
    owner?.userLocationDidFail()
  }
}
