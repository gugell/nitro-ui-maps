internal import MapLibre

extension MLNMapView {
  /// Where the map looks now: the centre of the area inside its content insets, its zoom and heading.
  var currentCamera: MapCamera {
    let center = centerCoordinate
    return MapCamera(latitude: center.latitude, longitude: center.longitude, zoom: zoomLevel, heading: direction)
  }
}
