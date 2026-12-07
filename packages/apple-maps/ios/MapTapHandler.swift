internal import MapKit
internal import UIKit

/// A single tap on the map away from any marker: a line under the finger fires onPolylinePress, a
/// polygon around it onPolygonPress, anywhere else fires onMapPress. Markers and clusters are MapKit's (its selection reports them),
/// and the map's double-tap, pinch and rotation must fail first, so zooming or turning the map
/// never also presses.
final class MapTapHandler: NSObject, UIGestureRecognizerDelegate {
  private weak var owner: HybridNativeAppleMapView?
  /// Points around the finger that still count as a hit on a line.
  private let slop: Double = 8

  init(owner: HybridNativeAppleMapView) {
    self.owner = owner
  }

  func attach(to mapView: LaidOutMapView) {
    let tap = UITapGestureRecognizer(target: self, action: #selector(handleTap(_:)))
    tap.delegate = self
    for recognizer in mapView.mapGestureRecognizers {
      switch recognizer {
      case let double as UITapGestureRecognizer where double.numberOfTapsRequired == 2:
        tap.require(toFail: double)
      // Two fingers that pinch or turn the map aren't a tap, even when one lands first.
      case is UIPinchGestureRecognizer, is UIRotationGestureRecognizer:
        tap.require(toFail: recognizer)
      default:
        break
      }
    }
    mapView.addGestureRecognizer(tap)
  }

  /// MapKit's own taps (selecting a marker) still run.
  func gestureRecognizer(_ gestureRecognizer: UIGestureRecognizer, shouldRecognizeSimultaneouslyWith other: UIGestureRecognizer) -> Bool {
    true
  }

  /// A touch on a marker or a cluster is MapKit's.
  func gestureRecognizer(_ gestureRecognizer: UIGestureRecognizer, shouldReceive touch: UITouch) -> Bool {
    var view = touch.view
    while let current = view {
      if current is MKAnnotationView { return false }
      view = current.superview
    }
    return true
  }

  @objc private func handleTap(_ recognizer: UITapGestureRecognizer) {
    guard recognizer.state == .ended, let owner, let mapView = recognizer.view as? MKMapView else { return }
    let point = recognizer.location(in: mapView)
    let coordinate = mapView.convert(point, toCoordinateFrom: mapView)
    if owner.reportsPolylinePresses {
      let nearby = mapView.convert(CGPoint(x: point.x + 1, y: point.y), toCoordinateFrom: mapView)
      let scale = MKMapPoint(coordinate).distance(to: MKMapPoint(nearby)) / MKMetersPerMapPointAtLatitude(coordinate.latitude)
      if let id = owner.polylineSync.polylineId(at: MKMapPoint(coordinate), mapPointsPerPoint: scale, slop: slop) {
        owner.didTap(polylineId: id)
        return
      }
    }
    if owner.reportsPolygonPresses, let id = owner.polygonSync.polygonId(at: MKMapPoint(coordinate)) {
      owner.didTap(polygonId: id)
      return
    }
    owner.didTap(coordinate: coordinate)
  }
}
