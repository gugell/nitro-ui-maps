import { Android, iOS } from 'nitro-core'
import type { View } from 'nitro-ui-renderer/hybrids'
import type { MapCamera } from './MapCamera'
import type { MapCoordinate } from './MapCoordinate'
import type { MapInsets } from './MapInsets'
import type { MapLocateResult } from './MapLocateResult'
import type { MapMarkerImage } from './MapMarkerImage'
import type { MapSourceData } from './MapSourceData'

export * from '#nitro/NativeMapView'

/**
 * MapLibre Native's map view (MLNMapView on iOS, MapView on Android), the maplibre engine's native half. The platform map owns every
 * gesture: pan with inertia, pinch, double-tap and two-finger tap to zoom, rotate, pitch.
 */
@iOS({ language: 'swift', implementation: { className: 'HybridNativeMapView' } })
@Android({ language: 'kotlin', implementation: { className: 'HybridNativeMapView' } })
export declare class NativeMapView extends View {
  public constructor()

  /** A complete MapLibre style document, as JSON. */
  styleJSON: string
  /** Replaces the data of the style's `geojson` sources by id. Sources not listed keep theirs. */
  sources: MapSourceData[]
  /** Marker images to draw and add to the style (re-added whenever the style reloads). */
  images: MapMarkerImage[]
  /** Layers a tap is tested against: a feature with a `markerId` property fires onMarkerPress, a cluster zooms in. */
  pressableLayerIds: string[]

  /** Moves the map when it differs from where the map is (the first camera jumps, later ones fly). */
  camera: MapCamera | undefined
  /** Edge room for views over the map. */
  insets: MapInsets

  scrollEnabled: boolean
  zoomEnabled: boolean
  rotateEnabled: boolean
  pitchEnabled: boolean
  /** Draws the user's location once the app may read it (never asks by itself: see locateUser). */
  showsUserLocation: boolean
  /** The location puck's colour, `0xRRGGBBAA`. */
  userLocationColor: number | undefined
  /** MapLibre's attribution button and logo. */
  attributionVisible: boolean

  /** After the camera settles, whoever moved it. */
  onCameraChange: ((camera: MapCamera, userInitiated: boolean) => void) | undefined
  /** A tap on a feature of a pressable layer that has a `markerId` property. */
  onMarkerPress: ((markerId: string) => void) | undefined
  /** A tap on the map away from any pressable feature. */
  onMapPress: ((coordinate: MapCoordinate) => void) | undefined

  /**
   * Centres on the user: asks for when-in-use location permission the first time, shows the puck,
   * then flies there at `zoom` (MapLibre zoom; the current zoom when undefined).
   */
  locateUser(zoom: number | undefined): Promise<MapLocateResult>
}
