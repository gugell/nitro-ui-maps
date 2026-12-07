/** A marker as the native map takes it: where it is and the images it wears (by name). */
export interface GoogleMapMarker {
  readonly id: string
  readonly latitude: number
  readonly longitude: number
  /** One of the view's images; the point image when absent. */
  readonly icon?: string
  /** Worn while it is the selected marker; `icon` when absent. */
  readonly selectedIcon?: string
}
