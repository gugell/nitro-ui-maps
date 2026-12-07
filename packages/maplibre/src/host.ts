// The native map as a renderer host component: each prop maps 1:1 onto the NativeMapView spec.
import { registerView, viewPropsSetters, type SharedViewProps } from 'nitro-ui-renderer'
import { NativeMapView } from './specs/NativeMapView.nitro'
import type { MapCamera } from './specs/MapCamera'
import type { MapCoordinate } from './specs/MapCoordinate'
import type { MapInsets } from './specs/MapInsets'
import type { MapLayerFilter } from './specs/MapLayerFilter'
import type { MapMarkerImage } from './specs/MapMarkerImage'
import type { MapSourceData } from './specs/MapSourceData'

/** The native host's props: what the engine's view sends after building its style and sources. */
export interface MapLibreHostProps extends Omit<SharedViewProps, 'children'> {
  styleJSON: string
  sources: MapSourceData[]
  images: MapMarkerImage[]
  layerFilters: MapLayerFilter[]
  pressableLayerIds: string[]
  camera: MapCamera | undefined
  insets: MapInsets
  scrollEnabled: boolean
  zoomEnabled: boolean
  rotateEnabled: boolean
  pitchEnabled: boolean
  showsUserLocation: boolean
  userLocationColor: number | undefined
  attributionVisible: boolean
  onCameraChange?: (camera: MapCamera, userInitiated: boolean) => void
  onMarkerPress?: (markerId: string) => void
  onPolylinePress?: (polylineId: string) => void
  onPolygonPress?: (polygonId: string) => void
  onMapPress?: (coordinate: MapCoordinate) => void
}

/** The host's entry in the renderer's view map: its native view and its props. */
export interface MapLibreHostDefinition {
  view: NativeMapView
  props: MapLibreHostProps
}

declare module 'nitro-ui-renderer' {
  interface ViewDefinitionMap {
    NitroMapLibreView: MapLibreHostDefinition
  }
}

export const MapLibreHost = registerView('NitroMapLibreView', () => new NativeMapView(), {
  ...viewPropsSetters,
  styleJSON: (view, json) => {
    view.styleJSON = json
  },
  sources: (view, sources) => {
    view.sources = sources
  },
  images: (view, images) => {
    view.images = images
  },
  layerFilters: (view, filters) => {
    view.layerFilters = filters
  },
  pressableLayerIds: (view, ids) => {
    view.pressableLayerIds = ids
  },
  camera: (view, camera) => {
    view.camera = camera
  },
  insets: (view, insets) => {
    view.insets = insets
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
  attributionVisible: (view, on) => {
    view.attributionVisible = on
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
