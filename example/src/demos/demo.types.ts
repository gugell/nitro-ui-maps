import type { MapCamera, MapMarker, MapPolygon, MapPolyline } from '@gugell/nitro-ui-maps'

/** What a demo draws, given the id of the line or shape pressed last (drawn highlighted). */
export interface DemoContent {
  readonly markers?: readonly MapMarker[]
  readonly polylines?: readonly MapPolyline[]
  readonly polygons?: readonly MapPolygon[]
  readonly clustering?: boolean
}

/** One use case: a name, a line about it, where the camera starts and what it draws. */
export interface Demo {
  readonly id: string
  readonly title: string
  readonly description: string
  readonly camera: MapCamera
  readonly content: (pressedId: string | null) => DemoContent
}
