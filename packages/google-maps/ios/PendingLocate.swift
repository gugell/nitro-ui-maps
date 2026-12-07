internal import Foundation
internal import NitroModules

/// A locateUser call waiting for the user's first location fix.
struct PendingLocate {
  let promise: any Promise<MapLocateResult>
  let zoom: Double?
  /// Tells one call from the next: only the latest call's fix moves the map.
  let id = UUID()
}
