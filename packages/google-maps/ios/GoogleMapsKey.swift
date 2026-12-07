internal import Foundation
internal import GoogleMaps

/// The Maps SDK needs the app's API key before the first map. The engine never takes it from
/// JavaScript: it reads `GMSApiKey` from the app's Info.plist, once.
enum GoogleMapsKey {
  static let infoPlistKey = "GMSApiKey"

  private static var provided = false

  static func provideOnce() {
    guard !provided else { return }
    provided = true
    let key = (Bundle.main.object(forInfoDictionaryKey: infoPlistKey) as? String)?.trimmingCharacters(in: .whitespaces) ?? ""
    if key.isEmpty {
      NSLog("[nitro-ui-maps] Google Maps: no %@ in Info.plist; the map draws without tiles.", infoPlistKey)
    }
    GMSServices.provideAPIKey(key)
  }
}
