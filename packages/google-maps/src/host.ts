// The native map as a renderer host component: each prop maps 1:1 onto the NativeGoogleMapView spec.
import { registerView, viewPropsSetters, type SharedViewProps } from 'nitro-ui-renderer'
import { NativeGoogleMapView } from './specs/NativeGoogleMapView.nitro'
import type { GoogleMapClusterStyle } from './specs/GoogleMapClusterStyle'
import type { GoogleMapMarker } from './specs/GoogleMapMarker'
import type { GoogleMapPolygon } from './specs/GoogleMapPolygon'
import type { GoogleMapPolyline } from './specs/GoogleMapPolyline'
import type { GoogleMapType } from './specs/GoogleMapType'
import type { MapCamera } from './specs/MapCamera'
import type { MapCoordinate } from './specs/MapCoordinate'
import type { MapInsets } from './specs/MapInsets'
import type { MapMarkerImage } from './specs/MapMarkerImage'

/** The native host's props: what the engine's view sends after converting the shared options. */
export interface GoogleMapHostProps extends Omit<SharedViewProps, 'children'> {
  markers: GoogleMapMarker[]
  selectedMarkerId: string | undefined
  images: MapMarkerImage[]
  pointImage: MapMarkerImage
  clustering: GoogleMapClusterStyle | undefined
  polylines: GoogleMapPolyline[]
  polygons: GoogleMapPolygon[]
  polygonsPressable: boolean
  camera: MapCamera | undefined
  insets: MapInsets
  mapType: GoogleMapType
  mapId: string | undefined
  mapStyle: string | undefined
  showsTraffic: boolean
  showsBuildings: boolean
  scrollEnabled: boolean
  zoomEnabled: boolean
  rotateEnabled: boolean
  pitchEnabled: boolean
  showsUserLocation: boolean
  onCameraChange?: (camera: MapCamera, userInitiated: boolean) => void
  onMarkerPress?: (markerId: string) => void
  onPolylinePress?: (polylineId: string) => void
  onPolygonPress?: (polygonId: string) => void
  onMapPress?: (coordinate: MapCoordinate) => void
}

/** The host's entry in the renderer's view map: its native view and its props. */
export interface GoogleMapHostDefinition {
  view: NativeGoogleMapView
  props: GoogleMapHostProps
}

declare module 'nitro-ui-renderer' {
  interface ViewDefinitionMap {
    NitroGoogleMapView: GoogleMapHostDefinition
  }
}

export const GoogleMapHost = registerView('NitroGoogleMapView', () => new NativeGoogleMapView(), {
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
  polygonsPressable: (view, on) => {
    view.polygonsPressable = on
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
  mapId: (view, id) => {
    view.mapId = id
  },
  mapStyle: (view, style) => {
    view.mapStyle = style
  },
  showsTraffic: (view, on) => {
    view.showsTraffic = on
  },
  showsBuildings: (view, on) => {
    view.showsBuildings = on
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
