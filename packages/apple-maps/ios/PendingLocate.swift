internal import NitroModules

/// A locateUser call waiting for the user's first location fix.
struct PendingLocate {
  let promise: any Promise<MapLocateResult>
  let zoom: Double?
}
