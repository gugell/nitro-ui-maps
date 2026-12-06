import type { Ref } from 'react'
import type { ColorValue, SharedViewProps } from 'nitro-ui-renderer'
import type { MapCamera } from './specs/MapCamera'
import type { MapCoordinate } from './specs/MapCoordinate'
import type { MapInsets } from './specs/MapInsets'
import type { MapLocateResult } from './specs/MapLocateResult'
import type { MapMarkerShape } from './specs/MapMarkerShape'

/** A MapLibre layer's `paint` or `layout` object (style-spec expressions allowed). */
export type MapPaint = Readonly<Record<string, unknown>>

/** A MapLibre style layer, as the style document holds it. */
export type MapLayer = Readonly<Record<string, unknown>> & { readonly id: string; readonly type: string }

/** A MapLibre style document (version 8). Typed loosely so any style-spec object fits. */
export type MapStyle = Readonly<Record<string, unknown>> & {
  readonly version: 8
  readonly sources: Readonly<Record<string, unknown>>
  readonly layers: readonly unknown[]
}

/** A style document, or the URL of one. */
export type MapStyleInput = MapStyle | string

/** What reading a style URL needs from a response. */
export interface MapStyleResponse {
  readonly ok: boolean
  readonly status: number
  json(): Promise<unknown>
}

/** Reads a style URL (the runtime's `fetch` by default). */
export type MapStyleFetch = (url: string) => Promise<MapStyleResponse>

/** Extra GeoJSON properties a marker carries, for data-driven paint (e.g. a category colour). */
export type MapMarkerProperties = Readonly<Record<string, string | number | boolean>>

/** A point on the map. `image` names one of the MapView's `markerImages`; without one it's drawn as a circle (`pointPaint`). */
export interface MapMarker {
  readonly id: string
  readonly coordinate: MapCoordinate
  readonly image?: string
  readonly properties?: MapMarkerProperties
}

/** Clustering: MapLibre's cluster radius and last clustered zoom, and the paint of the cluster circles and counts. */
export interface MapClusterOptions {
  readonly radius: number
  readonly maxZoom: number
  readonly circlePaint: MapPaint
  readonly countLayout: MapPaint
  readonly countPaint: MapPaint
}

/** What the marker layers draw: clusters (off when undefined) and the circle of markers without an image. */
export interface MapMarkerLayerOptions {
  readonly cluster?: MapClusterOptions
  readonly pointPaint?: MapPaint
}

/** The feature properties of a marker point. */
export type MapFeatureProperties = Record<string, string | number | boolean>

/** A GeoJSON point, `[longitude, latitude]`. */
export interface MarkerPoint {
  readonly type: 'Point'
  readonly coordinates: readonly [number, number]
}

/** A GeoJSON point feature for a marker. */
export interface MarkerFeature {
  readonly type: 'Feature'
  readonly id: string
  readonly geometry: MarkerPoint
  readonly properties: MapFeatureProperties
}

export interface MarkerFeatureCollection {
  readonly type: 'FeatureCollection'
  readonly features: readonly MarkerFeature[]
}

/** The GeoJSON of the two marker sources. */
export interface MapMarkerSources {
  readonly markers: MarkerFeatureCollection
  readonly selected: MarkerFeatureCollection
}

/** A marker image the map draws natively, with React colours. */
export interface MapMarkerImageSpec {
  readonly name: string
  readonly shape: MapMarkerShape
  /** Width and height in points, the border included. */
  readonly size: number
  readonly fillColor: ColorValue
  /** Defaults to white. */
  readonly borderColor?: ColorValue
  /** Defaults to 2. */
  readonly borderWidth?: number
  /** An SF Symbol (iOS only). */
  readonly symbol?: string
  /** Defaults to white. */
  readonly symbolColor?: ColorValue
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

/** What a MapView's ref can do. */
export interface MapViewHandle {
  /** Asks for location permission (the first time), shows the user, and centres on them. */
  locateUser(zoom?: number): Promise<MapLocateResult>
}

export interface MapViewProps extends Omit<SharedViewProps, 'children'> {
  /** Exposes locateUser. */
  ref?: Ref<MapViewHandle>
  /** The base style or its URL; the marker sources and layers are added on top. Defaults to OSM_RASTER_STYLE. */
  mapStyle?: MapStyleInput
  /** Drawn when the style URL can't be read. Defaults to OSM_RASTER_STYLE. */
  fallbackStyle?: MapStyle
  /** Reads the style URL. Defaults to the global `fetch`. */
  fetchStyle?: MapStyleFetch
  /** The style URL couldn't be read; the map draws `fallbackStyle`. */
  onStyleError?: (error: Error) => void
  /** Controlled camera. The map reports where it settles through `onCameraChange`; feed that back. */
  camera?: MapCamera
  markers?: readonly MapMarker[]
  selectedMarkerId?: string | null
  markerImages?: readonly MapMarkerImageSpec[]
  /** Clusters the markers (the picked one never). Off when undefined. */
  cluster?: MapClusterOptions
  /** The circle of markers without an image. */
  pointPaint?: MapPaint
  /** Room for views drawn over the map; the camera centres in what's left. */
  insets?: MapInsets
  /** Defaults to true. */
  scrollEnabled?: boolean
  /** Defaults to true. */
  zoomEnabled?: boolean
  /** Defaults to true. */
  rotateEnabled?: boolean
  /** Defaults to false. */
  pitchEnabled?: boolean
  /** Shows the user's location once permission is granted. Defaults to false; locateUser asks for it. */
  showsUserLocation?: boolean
  userLocationColor?: ColorValue
  /** Defaults to true. */
  attributionVisible?: boolean
  onCameraChange?: (camera: MapCamera, userInitiated: boolean) => void
  onMarkerPress?: (markerId: string) => void
  onMapPress?: (coordinate: MapCoordinate) => void
}
