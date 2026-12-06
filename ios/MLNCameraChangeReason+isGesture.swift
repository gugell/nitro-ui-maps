internal import MapLibre

extension MLNCameraChangeReason {
  /// Whether a gesture (pan, pinch, rotate, tilt, double-tap, one-finger zoom) moved the camera.
  var isGesture: Bool {
    let gestures: MLNCameraChangeReason = [
      .gesturePan, .gesturePinch, .gestureRotate, .gestureZoomIn, .gestureZoomOut,
      .gestureOneFingerZoom, .gestureTilt,
    ]
    return !isDisjoint(with: gestures)
  }
}
