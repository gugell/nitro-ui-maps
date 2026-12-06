internal import Foundation

/// MLNMapView loads styles by URL, so a style document is written to a file of this map's own in
/// the caches directory and loaded from there. Each write gets a new name: MapLibre caches a URL's
/// style, and an unchanged URL wouldn't reload.
final class MapStyleFile {
  private let directory = FileManager.default.temporaryDirectory.appendingPathComponent("nitro-ui-maps", isDirectory: true)
  private var current: URL?

  func write(_ json: String) -> URL? {
    let url = directory.appendingPathComponent("style-\(UUID().uuidString).json")
    do {
      try FileManager.default.createDirectory(at: directory, withIntermediateDirectories: true)
      try Data(json.utf8).write(to: url, options: .atomic)
    } catch {
      return nil
    }
    if let previous = current { try? FileManager.default.removeItem(at: previous) }
    current = url
    return url
  }

  deinit {
    if let current { try? FileManager.default.removeItem(at: current) }
  }
}
