/**
 * Where the map looks. `zoom` is MapLibre's zoom (512-point tiles: one level lower than the
 * 256-pixel "slippy map" zoom of raster tile URLs). `heading` is in degrees clockwise from north.
 */
export interface MapCamera {
  readonly latitude: number
  readonly longitude: number
  readonly zoom: number
  readonly heading?: number
}
