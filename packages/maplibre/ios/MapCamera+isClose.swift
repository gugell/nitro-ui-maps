internal import Foundation

extension MapCamera {
  /// Whether two cameras show the same view to within a point on screen: a camera the app echoes
  /// back from onCameraChange doesn't move the map again.
  func isClose(to other: MapCamera) -> Bool {
    let worldPoints = 512 * pow(2, min(zoom, other.zoom))
    let dx = abs(longitude - other.longitude) / 360 * worldPoints
    let dy = abs(latitude - other.latitude) / 180 * worldPoints
    let headingDelta = abs((heading ?? 0) - (other.heading ?? 0)).truncatingRemainder(dividingBy: 360)
    let sameHeading = heading == nil || other.heading == nil || min(headingDelta, 360 - headingDelta) < 0.5
    return dx < 1 && dy < 1 && abs(zoom - other.zoom) < 0.01 && sameHeading
  }
}
