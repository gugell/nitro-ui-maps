import type { MapMarkerShape } from './MapMarkerShape'

/**
 * A marker image the map draws natively and adds to its style under `name`, for a symbol layer's
 * `icon-image`. Colours are `0xRRGGBBAA`. `symbol` is an SF Symbol drawn in `symbolColor` on iOS;
 * Android draws the shape without it.
 */
export interface MapMarkerImage {
  readonly name: string
  readonly shape: MapMarkerShape
  /** Width and height in points, the border included. */
  readonly size: number
  readonly fillColor: number
  readonly borderColor: number
  readonly borderWidth: number
  readonly symbol?: string
  readonly symbolColor: number
}
