import type { MapMarkerShape } from './MapMarkerShape'

/**
 * A marker image the map draws natively and adds to its style under `name`, for a symbol layer's
 * `icon-image`. Colours are `0xRRGGBBAA`. The glyph is drawn in `glyphColor`: `sfSymbol` on iOS,
 * the app's drawable `androidDrawable` on Android.
 */
export interface MapMarkerImage {
  readonly name: string
  readonly shape: MapMarkerShape
  /** Width and height in points, the border included. */
  readonly size: number
  readonly fillColor: number
  readonly borderColor: number
  readonly borderWidth: number
  readonly sfSymbol?: string
  readonly androidDrawable?: string
  readonly glyphColor: number
}
