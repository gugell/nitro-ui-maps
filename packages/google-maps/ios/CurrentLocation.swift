internal import CoreLocation

/// One location fix for locateUser: the last known one when it is fresh, else a new request.
final class CurrentLocation: NSObject, CLLocationManagerDelegate {
  private let manager = CLLocationManager()
  private var waiting: [(CLLocation?) -> Void] = []

  override init() {
    super.init()
    manager.delegate = self
  }

  func fetch(_ completion: @escaping (CLLocation?) -> Void) {
    if let last = manager.location, -last.timestamp.timeIntervalSinceNow < 30 {
      completion(last)
      return
    }
    waiting.append(completion)
    manager.requestLocation()
  }

  func locationManager(_ manager: CLLocationManager, didUpdateLocations locations: [CLLocation]) {
    finish(locations.last)
  }

  func locationManager(_ manager: CLLocationManager, didFailWithError error: any Error) {
    finish(nil)
  }

  private func finish(_ location: CLLocation?) {
    let callbacks = waiting
    waiting = []
    for callback in callbacks { callback(location) }
  }
}
