internal import NitroUIRenderer
internal import UIKit

extension MapMarkerImage {
  /// The marker drawn: its shape filled, a border, a soft shadow and the SF Symbol in the middle
  /// (the Apple Maps engine draws the same).
  func render() -> UIImage {
    let shadow: CGFloat = 3
    let side = CGFloat(size)
    let canvas = CGSize(width: side + shadow * 2, height: side + shadow * 2)
    return UIGraphicsImageRenderer(size: canvas).image { context in
      let rect = CGRect(x: shadow, y: shadow - 1, width: side, height: side)
      let radius = shape == .circle ? side / 2 : side * 0.28
      let path = UIBezierPath(roundedRect: rect, cornerRadius: radius)
      context.cgContext.setShadow(offset: CGSize(width: 0, height: 1), blur: shadow, color: UIColor.black.withAlphaComponent(0.35).cgColor)
      UIColor(rgba: UInt32(clamping: Int64(borderColor))).setFill()
      path.fill()
      context.cgContext.setShadow(offset: .zero, blur: 0, color: nil)
      let border = CGFloat(borderWidth)
      let inner = rect.insetBy(dx: border, dy: border)
      UIColor(rgba: UInt32(clamping: Int64(fillColor))).setFill()
      UIBezierPath(roundedRect: inner, cornerRadius: max(0, radius - border)).fill()
      guard let sfSymbol, let glyph = symbolImage(named: sfSymbol, side: side * 0.5) else { return }
      glyph.draw(in: CGRect(x: rect.midX - glyph.size.width / 2, y: rect.midY - glyph.size.height / 2, width: glyph.size.width, height: glyph.size.height))
    }
  }

  /// Everything that changes how the image looks.
  var cacheKey: String {
    "\(shape)|\(size)|\(fillColor)|\(borderColor)|\(borderWidth)|\(sfSymbol ?? "")|\(glyphColor)"
  }

  private func symbolImage(named name: String, side: CGFloat) -> UIImage? {
    let configuration = UIImage.SymbolConfiguration(pointSize: side * 0.85, weight: .semibold)
    let color = UIColor(rgba: UInt32(clamping: Int64(glyphColor)))
    return UIImage(systemName: name, withConfiguration: configuration)?.withTintColor(color, renderingMode: .alwaysOriginal)
  }
}

extension UIColor {
  /// A spec colour (`0xRRGGBBAA`, as a JS number).
  convenience init(specColor: Double) {
    self.init(rgba: UInt32(clamping: Int64(specColor)))
  }
}
