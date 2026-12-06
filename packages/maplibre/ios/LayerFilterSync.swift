internal import Foundation
internal import MapLibre

/// Sets layer filters from style-spec JSON, skipping a layer whose filter didn't change.
final class LayerFilterSync {
  private var applied: [String: String] = [:]

  /// A new style has the style document's filters.
  func reset() {
    applied = [:]
  }

  func sync(_ filters: [MapLayerFilter], into style: MLNStyle) {
    for filter in filters where applied[filter.layerId] != filter.filterJSON {
      guard let layer = style.layer(withIdentifier: filter.layerId) as? MLNVectorStyleLayer,
            let object = try? JSONSerialization.jsonObject(with: Data(filter.filterJSON.utf8)) else { continue }
      layer.predicate = NSPredicate(mglJSONObject: object)
      applied[filter.layerId] = filter.filterJSON
    }
  }
}
