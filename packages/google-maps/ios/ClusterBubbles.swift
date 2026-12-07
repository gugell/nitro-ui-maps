internal import UIKit

/// Cluster bubbles in the app's cluster style, drawn as the Android engine draws them: the step's
/// diameter and fill for the count, a border, a soft shadow and the count in the middle
/// (abbreviated as MapLibre does: 1.2k, 12k). Each look is drawn once per style.
final class ClusterBubbles {
  private var style: GoogleMapClusterStyle?
  private var images: [String: UIImage] = [:]

  func setStyle(_ newStyle: GoogleMapClusterStyle?) {
    guard newStyle?.lookKey != style?.lookKey else { return }
    style = newStyle
    images = [:]
  }

  func image(count: Int) -> UIImage? {
    guard let style, let step = style.steps.last(where: { Int($0.minCount) <= count }) ?? style.steps.first else { return nil }
    let label = Self.abbreviated(count)
    let key = "\(step.minCount)|\(label)"
    if let image = images[key] { return image }
    let image = Self.draw(style: style, step: step, label: label)
    images[key] = image
    return image
  }

  private static func draw(style: GoogleMapClusterStyle, step: GoogleMapClusterStep, label: String) -> UIImage {
    let diameter = max(CGFloat(step.diameter), 1)
    let shadow: CGFloat = 2
    let side = diameter + shadow * 2
    return UIGraphicsImageRenderer(size: CGSize(width: side, height: side)).image { context in
      let rect = CGRect(x: shadow, y: shadow, width: diameter, height: diameter)
      context.cgContext.setShadow(offset: CGSize(width: 0, height: shadow / 2), blur: shadow, color: UIColor.black.withAlphaComponent(0.25).cgColor)
      UIColor(specColor: style.borderColor).setFill()
      UIBezierPath(ovalIn: rect).fill()
      context.cgContext.setShadow(offset: .zero, blur: 0, color: nil)
      UIColor(specColor: step.color).setFill()
      UIBezierPath(ovalIn: rect.insetBy(dx: CGFloat(style.borderWidth), dy: CGFloat(style.borderWidth))).fill()
      let font = UIFont.systemFont(ofSize: CGFloat(style.textSize), weight: .bold)
      let text = NSAttributedString(string: label, attributes: [.font: font, .foregroundColor: UIColor(specColor: style.textColor)])
      let size = text.size()
      text.draw(at: CGPoint(x: rect.midX - size.width / 2, y: rect.midY - size.height / 2))
    }
  }

  static func abbreviated(_ count: Int) -> String {
    if count >= 10_000 { return "\(Int((Double(count) / 1000).rounded()))k" }
    if count >= 1_000 { return "\((Double(count) / 100).rounded() / 10)k" }
    return "\(count)"
  }
}

extension GoogleMapClusterStyle {
  /// Everything that changes how a bubble looks (not which markers merge).
  var lookKey: String {
    let steps = self.steps.map { "\($0.minCount):\($0.diameter):\($0.color)" }.joined(separator: ",")
    return "\(steps)|\(borderColor)|\(borderWidth)|\(textColor)|\(textSize)"
  }
}
