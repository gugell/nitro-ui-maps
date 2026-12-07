import { Android, iOS } from 'nitro-core'
import type { View } from 'nitro-ui-renderer/hybrids'
import type { GoogleMapClusterStyle } from './GoogleMapClusterStyle'
import type { GoogleMapMarker } from './GoogleMapMarker'
import type { GoogleMapPolygon } from './GoogleMapPolygon'
import type { GoogleMapPolyline } from './GoogleMapPolyline'
import type { GoogleMapType } from './GoogleMapType'
import type { MapCamera } from './MapCamera'
import type { MapCoordinate } from './MapCoordinate'
import type { MapInsets } from './MapInsets'
import type { MapLocateResult } from './MapLocateResult'
import type { MapMarkerImage } from './MapMarkerImage'

export * from '#nitro/NativeGoogleMapView'

/**
 * The Google Maps SDK's map view, the google-maps engine's native half. Google's map owns every
 * gesture: pan with inertia, pinch, double-tap and two-finger tap to zoom, rotate, tilt. Cameras
 * cross the bridge in the shared zoom (a 512-point world at zoom 0); the native side converts to
 * Google's (a 256-point world), one level higher.
 */
@iOS({ language: 'swift', implementation: { className: 'HybridNativeGoogleMapView' } })
@Android({ language: 'kotlin', implementation: { className: 'HybridNativeGoogleMapView' } })
export declare class NativeGoogleMapView extends View {
  public constructor()

  /** Every marker; a changed list updates only the markers that moved, appeared or left. */
  markers: GoogleMapMarker[]
  /** Wears its `selectedIcon`, draws above the rest and never clusters (a cluster still counts it). */
  selectedMarkerId: string | undefined
  /** The images markers name. Each is drawn once, when it is new or changed. */
  images: MapMarkerImage[]
  /** What a marker without an icon wears: the point style as an image. */
  pointImage: MapMarkerImage
  /** Merges nearby markers into counted bubbles in this style; off when undefined. */
  clustering: GoogleMapClusterStyle | undefined
  /** Lines under the markers, later ones on top. */
  polylines: GoogleMapPolyline[]
  /** Filled areas under the lines, later ones on top. */
  polygons: GoogleMapPolygon[]
  /** Whether a tap on a polygon reports `onPolygonPress` (and is no map tap). */
  polygonsPressable: boolean

  /** Moves the map when it differs from where the map is (the first camera jumps, later ones fly). */
  camera: MapCamera | undefined
  /** Edge room for views over the map: the map's padding. */
  insets: MapInsets

  mapType: GoogleMapType
  /** A map id from the Google Cloud console (cloud styling); read when the map is created. */
  mapId: string | undefined
  /** A style JSON from the Google Maps styling wizard; the default look when undefined. */
  mapStyle: string | undefined
  showsTraffic: boolean
  showsBuildings: boolean

  scrollEnabled: boolean
  zoomEnabled: boolean
  rotateEnabled: boolean
  pitchEnabled: boolean
  /** Draws the user's location once the app may read it (never asks by itself: see locateUser). */
  showsUserLocation: boolean

  /** After the camera settles, whoever moved it. */
  onCameraChange: ((camera: MapCamera, userInitiated: boolean) => void) | undefined
  onMarkerPress: ((markerId: string) => void) | undefined
  /** A tap on a line (the top one under the finger), away from any marker. */
  onPolylinePress: ((polylineId: string) => void) | undefined
  /** A tap on a pressable polygon, away from any marker and line. */
  onPolygonPress: ((polygonId: string) => void) | undefined
  /** A tap on the map away from any marker, line and pressable polygon. */
  onMapPress: ((coordinate: MapCoordinate) => void) | undefined

  /**
   * Centres on the user: asks for when-in-use location permission the first time, shows the dot,
   * then flies there at `zoom` (shared zoom; the current zoom when undefined).
   */
  locateUser(zoom: number | undefined): Promise<MapLocateResult>
}
