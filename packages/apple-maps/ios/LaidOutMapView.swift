internal import MapKit
internal import UIKit

/// MKMapView that says when it has been laid out: a camera can't be placed before the map has a size.
final class LaidOutMapView: MKMapView {
  var onLayout: (() -> Void)?
  /// Camera altitude per metre a screen point spans, last measured while the map was flat.
  var altitudeRatio: Double?

  /// MapKit's own gesture recognizers: on the map and on its content view, depending on the iOS version.
  var mapGestureRecognizers: [UIGestureRecognizer] {
    (gestureRecognizers ?? []) + (subviews.first?.gestureRecognizers ?? [])
  }

  override func layoutSubviews() {
    super.layoutSubviews()
    onLayout?()
  }
}
