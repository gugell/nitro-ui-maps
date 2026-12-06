internal import MapLibre
internal import UIKit

extension MLNStyle {
  /// Replaces the GeoJSON of each listed `geojson` source the style has.
  func apply(sources: [MapSourceData]) {
    for data in sources {
      guard let source = source(withIdentifier: data.sourceId) as? MLNShapeSource,
            let shape = try? MLNShape(data: Data(data.geoJSON.utf8), encoding: String.Encoding.utf8.rawValue)
      else { continue }
      source.shape = shape
    }
  }

  /// Draws each marker image and adds it under its name.
  func add(images: [MapMarkerImage]) {
    for image in images {
      setImage(image.render(), forName: image.name)
    }
  }
}
