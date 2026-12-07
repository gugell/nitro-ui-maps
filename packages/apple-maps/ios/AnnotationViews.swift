internal import MapKit
internal import NitroUIRenderer
internal import UIKit

/// The clustering identifier every marker shares while clustering is on.
private let clusterGroup = "nitro-maps"

/// A marker drawn as its image, centred on its coordinate (as the MapLibre engine draws it).
final class MarkerAnnotationView: MKAnnotationView {
  static let reuseIdentifier = "nitro-maps-marker"

  func configure(_ annotation: MarkerAnnotation, sync: MarkerSync) {
    self.annotation = annotation
    image = sync.image(for: annotation)
    centerOffset = .zero
    canShowCallout = false
    if annotation.isSelected {
      clusteringIdentifier = nil
      displayPriority = .required
      zPriority = .max
    } else {
      clusteringIdentifier = sync.clustering == nil ? nil : clusterGroup
      // Clustering trades markers for bubbles; without it every marker shows, overlapping.
      displayPriority = sync.clustering == nil ? .required : .defaultHigh
      zPriority = .defaultUnselected
    }
  }
}

/// A cluster bubble: the step's colour and size for its count, a border, the count in the middle.
final class ClusterAnnotationView: MKAnnotationView {
  static let reuseIdentifier = "nitro-maps-cluster"

  func configure(_ cluster: MKClusterAnnotation, style: AppleMapClusterStyle?) {
    annotation = cluster
    canShowCallout = false
    displayPriority = .required
    guard let style else { return }
    image = Self.render(count: cluster.memberAnnotations.count, style: style)
  }

  private static func render(count: Int, style: AppleMapClusterStyle) -> UIImage {
    let step = style.steps.last { Double(count) >= $0.minCount } ?? style.steps.first
    let diameter = CGFloat(step?.diameter ?? 40)
    let fill = UIColor(rgba: UInt32(clamping: Int64(step?.color ?? 0x7C3A_EDFF)))
    let border = CGFloat(style.borderWidth)
    let rect = CGRect(x: 0, y: 0, width: diameter, height: diameter)
    return UIGraphicsImageRenderer(size: rect.size).image { _ in
      UIColor(rgba: UInt32(clamping: Int64(style.borderColor))).setFill()
      UIBezierPath(ovalIn: rect).fill()
      fill.setFill()
      UIBezierPath(ovalIn: rect.insetBy(dx: border, dy: border)).fill()
      let text = NSAttributedString(
        string: "\(count)",
        attributes: [
          .font: UIFont.systemFont(ofSize: CGFloat(style.textSize), weight: .semibold),
          .foregroundColor: UIColor(rgba: UInt32(clamping: Int64(style.textColor))),
        ]
      )
      let size = text.size()
      text.draw(at: CGPoint(x: rect.midX - size.width / 2, y: rect.midY - size.height / 2))
    }
  }
}
