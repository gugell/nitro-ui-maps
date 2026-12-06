internal import Foundation
internal import MapLibre
internal import UIKit

/// Keeps the style's marker images in step with the wanted set: new or changed images are drawn
/// off the main thread and added, images no longer wanted are removed, unchanged ones are left alone.
final class MarkerImageSync {
  private var drawn: [String: String] = [:]
  private var generation = 0
  private let queue = DispatchQueue(label: "nitro-maplibre.marker-images", qos: .userInitiated)

  /// A new style holds no images.
  func reset() {
    drawn = [:]
    generation += 1
  }

  func sync(_ images: [MapMarkerImage], into style: MLNStyle) {
    generation += 1
    let current = generation
    var wanted: [String: MapMarkerImage] = [:]
    for image in images where wanted[image.name] == nil { wanted[image.name] = image }
    for name in drawn.keys where wanted[name] == nil {
      style.removeImage(forName: name)
      drawn[name] = nil
    }
    let changed = wanted.values.filter { drawn[$0.name] != $0.cacheKey }
    guard !changed.isEmpty else { return }
    queue.async {
      let rendered = changed.map { (name: $0.name, key: $0.cacheKey, image: $0.render()) }
      DispatchQueue.main.async { [weak self, weak style] in
        // A later sync or a new style supersedes this one (the later sync draws what this one would have).
        guard let self, let style, current == self.generation else { return }
        for item in rendered {
          style.setImage(item.image, forName: item.name)
          self.drawn[item.name] = item.key
        }
      }
    }
  }
}

extension MapMarkerImage {
  /// Everything that changes how the image looks.
  var cacheKey: String {
    "\(shape)|\(size)|\(fillColor)|\(borderColor)|\(borderWidth)|\(sfSymbol ?? "")|\(glyphColor)"
  }
}
