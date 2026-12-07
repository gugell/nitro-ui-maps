internal import GoogleMaps
internal import UIKit

/// The view NitroUI lays out: it holds the GMSMapView (a new map id is a new map, so the map can
/// be swapped under it) and says when it has a size, since a camera can't be placed before.
final class MapContainer: UIView {
  var onLayout: (() -> Void)?
  var map: GMSMapView? {
    didSet {
      oldValue?.removeFromSuperview()
      if let map {
        map.frame = bounds
        map.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        addSubview(map)
      }
    }
  }

  override func layoutSubviews() {
    super.layoutSubviews()
    map?.frame = bounds
    onLayout?()
  }
}
