internal import CoreLocation

/// When-in-use location permission: asked only when the app asks for it (a locate button), never
/// at launch. Needs NSLocationWhenInUseUsageDescription in the app's Info.plist.
final class LocationAuthorizer: NSObject, CLLocationManagerDelegate {
  private let manager = CLLocationManager()
  private var waiting: [(Bool) -> Void] = []

  override init() {
    super.init()
    manager.delegate = self
  }

  var isAuthorized: Bool {
    switch manager.authorizationStatus {
    case .authorizedAlways, .authorizedWhenInUse: return true
    default: return false
    }
  }

  /// Calls back on the main thread with whether the app may read the location, asking first if it never has.
  func requestWhenInUse(_ completion: @escaping (Bool) -> Void) {
    switch manager.authorizationStatus {
    case .notDetermined:
      waiting.append(completion)
      manager.requestWhenInUseAuthorization()
    case .authorizedAlways, .authorizedWhenInUse:
      completion(true)
    default:
      completion(false)
    }
  }

  func locationManagerDidChangeAuthorization(_ manager: CLLocationManager) {
    guard manager.authorizationStatus != .notDetermined, !waiting.isEmpty else { return }
    let callbacks = waiting
    waiting = []
    let authorized = isAuthorized
    for callback in callbacks { callback(authorized) }
  }
}
