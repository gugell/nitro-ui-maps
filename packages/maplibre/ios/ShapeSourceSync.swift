internal import Foundation
internal import MapLibre

/// Applies GeoJSON to the style's shape sources. Keeps each source's newest JSON across styles (a
/// prop update lists only the sources that changed), skips a source whose JSON is already applied,
/// and parses off the main thread: only the shape assignment runs on it.
final class ShapeSourceSync {
  private var latest: [String: String] = [:]
  private var applied: [String: String] = [:]
  private var generations: [String: Int] = [:]
  private let queue = DispatchQueue(label: "nitro-maplibre.geojson", qos: .userInitiated)

  /// Takes the listed sources' new JSON and applies it to the style, once there is one.
  func update(_ sources: [MapSourceData], style: MLNStyle?) {
    for data in sources { latest[data.sourceId] = data.geoJSON }
    if let style { apply(to: style) }
  }

  /// A new style holds the style document's (empty) data: every source is applied again, and parses
  /// still in flight for the old style are dropped.
  func styleDidLoad(_ style: MLNStyle) {
    applied = [:]
    generations = generations.mapValues { $0 + 1 }
    apply(to: style)
  }

  private func apply(to style: MLNStyle) {
    for (id, json) in latest where applied[id] != json {
      let current = (generations[id] ?? 0) + 1
      generations[id] = current
      applied[id] = json
      queue.async {
        let shape = try? MLNShape(data: Data(json.utf8), encoding: String.Encoding.utf8.rawValue)
        DispatchQueue.main.async { [weak self, weak style] in
          guard let self, let style, let shape, self.generations[id] == current,
                let source = style.source(withIdentifier: id) as? MLNShapeSource else { return }
          source.shape = shape
        }
      }
    }
  }
}
