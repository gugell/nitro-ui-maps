/** Room, in points, kept clear at each edge for views drawn over the map; the camera centres in what's left. */
export interface MapInsets {
  readonly top: number
  readonly right: number
  readonly bottom: number
  readonly left: number
}
