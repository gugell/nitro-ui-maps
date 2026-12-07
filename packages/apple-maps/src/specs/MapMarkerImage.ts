import type { MapMarkerShape } from './MapMarkerShape'

/**
 * A marker image the map draws natively, named so markers can wear it. Colours are `0xRRGGBBAA`;
 * the SF Symbol is drawn in `glyphColor`.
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
  readonly glyphColor: number
}
