internal import CoreLocation
internal import Foundation
internal import GoogleMaps

/// The shared zoom counts a 512-point world at zoom 0; Google's counts a 256-point one, so the same
/// view is one Google level higher (as on Android).
let googleZoomOffset = 1.0

func googleZoom(_ shared: Double) -> Float { Float(shared + googleZoomOffset) }

func sharedZoom(_ google: Float) -> Double { Double(google) - googleZoomOffset }

extension GMSCameraPosition {
  /// The camera as the spec's, in the shared zoom.
  var mapCamera: MapCamera {
    MapCamera(latitude: target.latitude, longitude: target.longitude, zoom: sharedZoom(zoom), heading: bearing)
  }
}

extension MapCamera {
  /// Whether this camera is where the map already is: within about a screen point, a hundredth of a
  /// zoom level and half a degree. The JS side echoes settled cameras back; those are not moves.
  func isClose(to position: GMSCameraPosition) -> Bool {
    let degreesPerPoint = 360 / (256 * pow(2, Double(position.zoom)))
    let headingDelta = heading.map { abs((($0 - position.bearing + 540).truncatingRemainder(dividingBy: 360)) - 180) } ?? 0
    return abs(latitude - position.target.latitude) < degreesPerPoint &&
      abs(longitude - position.target.longitude) < degreesPerPoint &&
      abs(Double(googleZoom(zoom) - position.zoom)) < 0.01 &&
      headingDelta < 0.5
  }
}
