import { Android, iOS } from 'nitro-core'
import type { View } from 'nitro-ui-renderer/hybrids'
import type { AppleMapClusterStyle } from './AppleMapClusterStyle'
import type { AppleMapMarker } from './AppleMapMarker'
import type { AppleMapPolygon } from './AppleMapPolygon'
import type { AppleMapPolyline } from './AppleMapPolyline'
import type { AppleMapColorScheme, AppleMapType } from './AppleMapType'
import type { MapCamera } from './MapCamera'
import type { MapCoordinate } from './MapCoordinate'
import type { MapInsets } from './MapInsets'
import type { MapLocateResult } from './MapLocateResult'
import type { MapMarkerImage } from './MapMarkerImage'

export * from '#nitro/NativeAppleMapView'

/**
 * MapKit's MKMapView, the apple-maps engine's native half. Apple's map owns every gesture: pan with
 * inertia, pinch, double-tap and two-finger tap to zoom, rotate, pitch. Android has no Apple map:
 * there it is an empty view, so an app that installs this engine still builds for Android (and
 * draws Android's maps with another engine).
 */
@iOS({ language: 'swift', implementation: { className: 'HybridNativeAppleMapView' } })
@Android({ language: 'kotlin', implementation: { className: 'HybridNativeAppleMapView' } })
export declare class NativeAppleMapView extends View {
  public constructor()

  /** Every marker; a changed list updates only the markers that moved, appeared or left. */
  markers: AppleMapMarker[]
  /** Wears its `selectedIcon`, draws above the rest and never clusters. */
  selectedMarkerId: string | undefined
  /** The images markers name. Each is drawn once, when it is new or changed. */
  images: MapMarkerImage[]
  /** What a marker without an icon wears: the point style as an image. */
  pointImage: MapMarkerImage
  /** Clusters markers that overlap, drawn in this style; off when undefined. */
  clustering: AppleMapClusterStyle | undefined
  /** Lines under the markers and labels, later ones on top. */
  polylines: AppleMapPolyline[]
  /** Filled areas under the lines, later ones on top. */
  polygons: AppleMapPolygon[]

  /** Moves the map when it differs from where the map is (the first camera jumps, later ones fly). */
  camera: MapCamera | undefined
  /** Edge room for views over the map. */
  insets: MapInsets

  mapType: AppleMapType
  colorScheme: AppleMapColorScheme
  showsPointsOfInterest: boolean
  showsTraffic: boolean

  scrollEnabled: boolean
  zoomEnabled: boolean
  rotateEnabled: boolean
  pitchEnabled: boolean
  /** Draws the user's location once the app may read it (never asks by itself: see locateUser). */
  showsUserLocation: boolean
  /** The location dot's colour, `0xRRGGBBAA`. */
  userLocationColor: number | undefined

  /** After the camera settles, whoever moved it. */
  onCameraChange: ((camera: MapCamera, userInitiated: boolean) => void) | undefined
  onMarkerPress: ((markerId: string) => void) | undefined
  /** A tap on a line (the top one under the finger), away from any marker. */
  onPolylinePress: ((polylineId: string) => void) | undefined
  /** A tap inside a polygon (the top one), away from any marker and line. */
  onPolygonPress: ((polygonId: string) => void) | undefined
  /** A tap on the map away from any marker, line and polygon. */
  onMapPress: ((coordinate: MapCoordinate) => void) | undefined

  /**
   * Centres on the user: asks for when-in-use location permission the first time, shows the dot,
   * then flies there at `zoom` (the current zoom when undefined).
   */
  locateUser(zoom: number | undefined): Promise<MapLocateResult>
}
