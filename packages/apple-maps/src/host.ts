// The native map as a renderer host component: each prop maps 1:1 onto the NativeAppleMapView spec.
import { registerView, viewPropsSetters, type SharedViewProps } from 'nitro-ui-renderer'
import { NativeAppleMapView } from './specs/NativeAppleMapView.nitro'
import type { AppleMapClusterStyle } from './specs/AppleMapClusterStyle'
import type { AppleMapMarker } from './specs/AppleMapMarker'
import type { AppleMapPolygon } from './specs/AppleMapPolygon'
import type { AppleMapPolyline } from './specs/AppleMapPolyline'
import type { AppleMapColorScheme, AppleMapType } from './specs/AppleMapType'
import type { MapCamera } from './specs/MapCamera'
import type { MapCoordinate } from './specs/MapCoordinate'
import type { MapInsets } from './specs/MapInsets'
import type { MapMarkerImage } from './specs/MapMarkerImage'

/** The native host's props: what the engine's view sends after converting the shared options. */
export interface AppleMapHostProps extends Omit<SharedViewProps, 'children'> {
  markers: AppleMapMarker[]
  selectedMarkerId: string | undefined
  images: MapMarkerImage[]
  pointImage: MapMarkerImage
  clustering: AppleMapClusterStyle | undefined
  polylines: AppleMapPolyline[]
  polygons: AppleMapPolygon[]
  camera: MapCamera | undefined
  insets: MapInsets
  mapType: AppleMapType
  colorScheme: AppleMapColorScheme
  showsPointsOfInterest: boolean
  showsTraffic: boolean
  scrollEnabled: boolean
  zoomEnabled: boolean
  rotateEnabled: boolean
  pitchEnabled: boolean
  showsUserLocation: boolean
  userLocationColor: number | undefined
  onCameraChange?: (camera: MapCamera, userInitiated: boolean) => void
  onMarkerPress?: (markerId: string) => void
  onPolylinePress?: (polylineId: string) => void
  onPolygonPress?: (polygonId: string) => void
  onMapPress?: (coordinate: MapCoordinate) => void
}

/** The host's entry in the renderer's view map: its native view and its props. */
export interface AppleMapHostDefinition {
  view: NativeAppleMapView
  props: AppleMapHostProps
}

declare module 'nitro-ui-renderer' {
  interface ViewDefinitionMap {
    NitroAppleMapView: AppleMapHostDefinition
  }
}

export const AppleMapHost = registerView('NitroAppleMapView', () => new NativeAppleMapView(), {
  ...viewPropsSetters,
  markers: (view, markers) => {
    view.markers = markers
  },
  selectedMarkerId: (view, id) => {
    view.selectedMarkerId = id
  },
  images: (view, images) => {
    view.images = images
  },
  pointImage: (view, image) => {
    view.pointImage = image
  },
  clustering: (view, style) => {
    view.clustering = style
  },
  polylines: (view, polylines) => {
    view.polylines = polylines
  },
  polygons: (view, polygons) => {
    view.polygons = polygons
  },
  camera: (view, camera) => {
    view.camera = camera
  },
  insets: (view, insets) => {
    view.insets = insets
  },
  mapType: (view, type) => {
    view.mapType = type
  },
  colorScheme: (view, scheme) => {
    view.colorScheme = scheme
  },
  showsPointsOfInterest: (view, on) => {
    view.showsPointsOfInterest = on
  },
  showsTraffic: (view, on) => {
    view.showsTraffic = on
  },
  scrollEnabled: (view, on) => {
    view.scrollEnabled = on
  },
  zoomEnabled: (view, on) => {
    view.zoomEnabled = on
  },
  rotateEnabled: (view, on) => {
    view.rotateEnabled = on
  },
  pitchEnabled: (view, on) => {
    view.pitchEnabled = on
  },
  showsUserLocation: (view, on) => {
    view.showsUserLocation = on
  },
  userLocationColor: (view, color) => {
    view.userLocationColor = color
  },
  onCameraChange: (view, callback) => {
    view.onCameraChange = callback
  },
  onMarkerPress: (view, callback) => {
    view.onMarkerPress = callback
  },
  onPolylinePress: (view, callback) => {
    view.onPolylinePress = callback
  },
  onPolygonPress: (view, callback) => {
    view.onPolygonPress = callback
  },
  onMapPress: (view, callback) => {
    view.onMapPress = callback
  },
})
