/** A point on the map, in degrees (WGS 84). */
export interface MapCoordinate {
  readonly latitude: number
  readonly longitude: number
}

/**
 * Where the map looks. `zoom` is the vector-map zoom (a 512-point world at zoom 0, as MapLibre and
 * Mapbox count it; one level below the 256-pixel zoom of raster tile URLs). Every engine converts
 * from this one scale. `heading` is degrees clockwise from north; undefined keeps the map's.
 */
export interface MapCamera {
  readonly latitude: number
  readonly longitude: number
  readonly zoom: number
  readonly heading?: number
}

/** Room, in points, kept clear at each edge for views drawn over the map; the camera centres in what's left. */
export interface MapInsets {
  readonly top: number
  readonly right: number
  readonly bottom: number
  readonly left: number
}

/** A centre and the span around it, in degrees. */
export interface MapRegion {
  readonly latitude: number
  readonly longitude: number
  readonly latitudeDelta: number
  readonly longitudeDelta: number
}

/** A view's size in points. */
export interface MapViewSize {
  readonly width: number
  readonly height: number
}

/** How a request to centre on the user ended. */
export type MapLocateResult = 'located' | 'denied' | 'unavailable'
