// The native map as a renderer host component: each prop maps 1:1 onto the NativeMapView spec.
import { registerView, viewPropsSetters, type SharedViewProps } from 'nitro-ui-renderer'
import { NativeMapView } from './specs/NativeMapView.nitro'
import type { MapCamera } from './specs/MapCamera'
import type { MapCoordinate } from './specs/MapCoordinate'
import type { MapInsets } from './specs/MapInsets'
import type { MapMarkerImage } from './specs/MapMarkerImage'
import type { MapSourceData } from './specs/MapSourceData'

const NO_INSETS: MapInsets = { top: 0, right: 0, bottom: 0, left: 0 }

/** The native host's props: what the MapView sends after building its style and sources. */
export interface MapHostProps extends Omit<SharedViewProps, 'children'> {
  styleJSON: string
  sources: MapSourceData[]
  images: MapMarkerImage[]
  pressableLayerIds: string[]
  camera?: MapCamera
  insets?: MapInsets
  scrollEnabled?: boolean
  zoomEnabled?: boolean
  rotateEnabled?: boolean
  pitchEnabled?: boolean
  showsUserLocation?: boolean
  userLocationColor?: number
  attributionVisible?: boolean
  onCameraChange?: (camera: MapCamera, userInitiated: boolean) => void
  onMarkerPress?: (markerId: string) => void
  onMapPress?: (coordinate: MapCoordinate) => void
}

/** The host's entry in the renderer's view map: its native view and its props. */
export interface MapHostDefinition {
  view: NativeMapView
  props: MapHostProps
}

declare module 'nitro-ui-renderer' {
  interface ViewDefinitionMap {
    NitroMapView: MapHostDefinition
  }
}

export const MapHost = registerView('NitroMapView', () => new NativeMapView(), {
  ...viewPropsSetters,
  styleJSON: (view, json) => { view.styleJSON = json },
  sources: (view, sources) => { view.sources = sources },
  images: (view, images) => { view.images = images },
  pressableLayerIds: (view, ids) => { view.pressableLayerIds = ids },
  camera: (view, camera) => { view.camera = camera },
  insets: (view, insets) => { view.insets = insets === undefined ? NO_INSETS : insets },
  scrollEnabled: (view, on) => { view.scrollEnabled = on !== false },
  zoomEnabled: (view, on) => { view.zoomEnabled = on !== false },
  rotateEnabled: (view, on) => { view.rotateEnabled = on !== false },
  pitchEnabled: (view, on) => { view.pitchEnabled = on === true },
  showsUserLocation: (view, on) => { view.showsUserLocation = on === true },
  userLocationColor: (view, color) => { view.userLocationColor = color },
  attributionVisible: (view, on) => { view.attributionVisible = on !== false },
  onCameraChange: (view, callback) => { view.onCameraChange = callback },
  onMarkerPress: (view, callback) => { view.onMarkerPress = callback },
  onMapPress: (view, callback) => { view.onMapPress = callback },
})
