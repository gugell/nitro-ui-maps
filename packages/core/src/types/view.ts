import type { Ref } from 'react'
import type { ColorValue, SharedViewProps } from 'nitro-ui-renderer'
import type { MapClusterStyle } from './clustering'
import type { MapCamera, MapCoordinate, MapInsets, MapLocateResult } from './geo'
import type { MapMarker, MapMarkerIcon, MapPointStyle, ResolvedMapMarkerIcon } from './markers'
import type { MapPolygon, ResolvedMapPolygon } from './polygons'
import type { MapPolyline, ResolvedMapPolyline } from './polylines'

/** Which gestures move the map. The engine's own: inertia, double-tap and two-finger tap included. */
export interface MapGestures {
  readonly pan: boolean
  readonly zoom: boolean
  readonly rotate: boolean
  readonly pitch: boolean
}

/** The user's location dot. Shown once the app may read the location; asking is `locateUser`'s job. */
export interface MapUserLocation {
  readonly visible: boolean
  /** The engine's own colour when null. */
  readonly color: ColorValue | null
}

/** What a map tells its screen. */
export interface MapViewEvents {
  /** The camera settled after a move; `userInitiated` when a gesture moved it. Feed it back as `camera`. */
  readonly onCameraChange?: (camera: MapCamera, userInitiated: boolean) => void
  /** A marker was tapped. */
  readonly onMarkerPress?: (markerId: string) => void
  /** The map was tapped away from any marker and line. */
  readonly onMapPress?: (coordinate: MapCoordinate) => void
  /** A polyline was tapped (markers take the tap first). Engines list `press` in `polylineFeatures`. */
  readonly onPolylinePress?: (polylineId: string) => void
  /** A polygon was tapped (markers and lines take the tap first). Engines list `press` in `polygonFeatures`. */
  readonly onPolygonPress?: (polygonId: string) => void
}

/**
 * A map view's options, whatever engine draws it. Every one is optional: `resolveMapViewOptions`
 * fills the defaults, so engines never apply their own.
 */
export interface MapViewOptions extends MapViewEvents {
  /** Controlled camera. The map reports where it settles through `onCameraChange`. */
  readonly camera?: MapCamera
  readonly markers?: readonly MapMarker[]
  /** Drawn above the others; a cluster around it still counts it. */
  readonly selectedMarkerId?: string | null
  /** Lines under the markers, later ones on top. Compared by identity, like markers: memoize the array. */
  readonly polylines?: readonly MapPolyline[]
  /** Filled areas under the lines, later ones on top. Compared by identity: memoize the array. */
  readonly polygons?: readonly MapPolygon[]
  readonly markerIcons?: readonly MapMarkerIcon[]
  /** How markers without an icon are drawn. */
  readonly pointStyle?: Partial<MapPointStyle>
  /** `true` for the default bubbles, an object to change them; off when absent or false. */
  readonly clustering?: boolean | Partial<MapClusterStyle>
  /** Pan, zoom and rotate are on, pitch off, unless set. */
  readonly gestures?: Partial<MapGestures>
  /** `true` shows the dot in the engine's colour; an object sets its colour. */
  readonly userLocation?: boolean | Partial<MapUserLocation>
  readonly insets?: MapInsets
  /** The engine's attribution and logo. On by default: turn it off only if the app credits the map elsewhere. */
  readonly attribution?: boolean
}

/** The options with every default applied and invalid markers dropped: what an engine's view receives. */
export interface ResolvedMapViewOptions extends MapViewEvents {
  readonly camera: MapCamera | null
  readonly markers: readonly MapMarker[]
  readonly selectedMarkerId: string | null
  readonly polylines: readonly ResolvedMapPolyline[]
  readonly polygons: readonly ResolvedMapPolygon[]
  readonly markerIcons: readonly ResolvedMapMarkerIcon[]
  readonly pointStyle: MapPointStyle
  readonly clustering: MapClusterStyle | null
  readonly gestures: MapGestures
  readonly userLocation: MapUserLocation
  readonly insets: MapInsets
  readonly attribution: boolean
}

/** The resolved options an engine's capabilities speak to. */
export type MapCapabilityOptions = Pick<
  ResolvedMapViewOptions,
  | 'clustering'
  | 'gestures'
  | 'userLocation'
  | 'markerIcons'
  | 'polylines'
  | 'onPolylinePress'
  | 'polygons'
  | 'onPolygonPress'
>

/** What a map view's ref can do. */
export interface MapViewHandle {
  /** Asks for location permission the first time, shows the user, and centres on them at `zoom` (the current zoom when undefined). */
  locateUser(zoom?: number): Promise<MapLocateResult>
}

/** The layout and style props every NitroUI view takes (children excepted: a map has none). */
export type MapLayoutProps = Omit<SharedViewProps, 'children'>

/** The ref a map view takes. */
export interface MapViewRefProp {
  readonly ref?: Ref<MapViewHandle>
}

/** A map view's props: options, layout and the ref. */
export type MapViewProps = MapViewOptions & MapLayoutProps & MapViewRefProp
