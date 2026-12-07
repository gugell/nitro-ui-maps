internal import CoreLocation
internal import MapKit
internal import UIKit

// MapKit has no zoom level: it places a camera at an altitude. The shared camera counts zoom on a
// 512-point world at zoom 0, and MapKit's world is 2^28 map points wide, so at zoom z one screen
// point spans 2^(19 - z) map points. Both directions go through that scale, measured on screen, so
// a camera the app echoes back from onCameraChange lands where it was.

/// Map points per screen point at a zoom.
func mapPointsPerPoint(zoom: Double) -> Double { pow(2, 19 - zoom) }

/// The zoom at which one screen point spans this many map points.
func zoom(mapPointsPerPoint: Double) -> Double { 19 - log2(mapPointsPerPoint) }

extension LaidOutMapView {
  /// The centre of the room the insets leave, in the view's points.
  private func insetCenter(_ insets: UIEdgeInsets) -> CGPoint {
    let room = bounds.inset(by: insets)
    return CGPoint(x: room.midX, y: room.midY)
  }

  /// Map points per screen point now, measured across the inset centre (whatever the heading).
  private func currentMapPointsPerPoint(at point: CGPoint) -> Double {
    let half: CGFloat = 50
    let a = MKMapPoint(convert(CGPoint(x: point.x - half, y: point.y), toCoordinateFrom: self))
    let b = MKMapPoint(convert(CGPoint(x: point.x + half, y: point.y), toCoordinateFrom: self))
    return a.distance(to: b) / MKMetersPerMapPointAtLatitude(a.coordinate.latitude) / Double(half * 2)
  }

  /// Where the map looks: the coordinate at the centre of the inset room, the zoom there, the heading.
  func currentCamera(insets: UIEdgeInsets) -> MapCamera {
    let point = insetCenter(insets)
    let center = convert(point, toCoordinateFrom: self)
    return MapCamera(
      latitude: center.latitude,
      longitude: center.longitude,
      zoom: zoom(mapPointsPerPoint: currentMapPointsPerPoint(at: point)),
      heading: camera.heading
    )
  }

  /// Moves the map so `target` sits at the centre of the inset room at its zoom and heading.
  func move(to target: MapCamera, insets: UIEdgeInsets, animated: Bool) {
    let scale = mapPointsPerPoint(zoom: target.zoom)
    let heading = target.heading ?? camera.heading
    // The view's centre is off the inset centre by half the difference of the insets, on screen;
    // turned by the heading, that is an offset in map points from the target.
    let dx = Double(insets.right - insets.left) / 2
    let dy = Double(insets.bottom - insets.top) / 2
    let radians = heading * .pi / 180
    let east = (dx * cos(radians) - dy * sin(radians)) * scale
    let south = (dx * sin(radians) + dy * cos(radians)) * scale
    let targetPoint = MKMapPoint(CLLocationCoordinate2D(latitude: target.latitude, longitude: target.longitude))
    let centerPoint = MKMapPoint(x: targetPoint.x + east, y: targetPoint.y + south)
    let camera = MKMapCamera(
      lookingAtCenter: centerPoint.coordinate,
      fromDistance: altitude(forMapPointsPerPoint: scale, latitude: centerPoint.coordinate.latitude),
      pitch: 0,
      heading: heading
    )
    setCamera(camera, animated: animated)
  }

  /// The altitude that shows `scale` map points per screen point. Altitude and scale are
  /// proportional for a flat camera, so the ratio measured on the map carries over; while the map
  /// is pitched it can't be measured, and the last flat one is used (the map starts flat).
  private func altitude(forMapPointsPerPoint scale: Double, latitude: CLLocationDegrees) -> CLLocationDistance {
    if camera.pitch == 0 {
      let center = CGPoint(x: bounds.midX, y: bounds.midY)
      let metresPerPoint = currentMapPointsPerPoint(at: center) * MKMetersPerMapPointAtLatitude(camera.centerCoordinate.latitude)
      if metresPerPoint > 0, metresPerPoint.isFinite { altitudeRatio = camera.centerCoordinateDistance / metresPerPoint }
    }
    return (altitudeRatio ?? 0) * scale * MKMetersPerMapPointAtLatitude(latitude)
  }
}
