import { useImperativeHandle, useMemo, useRef } from 'react'
import { processColor } from 'nitro-ui-renderer'
import { MapHost } from './MapHost'
import { markerSources, MARKERS_SOURCE, PRESSABLE_LAYERS, SELECTED_SOURCE, withMarkerLayers } from './markers'
import { OSM_RASTER_STYLE } from './style'
import { useMapStyle } from './useMapStyle'
import type { NativeMapView } from './specs/NativeMapView.nitro'
import type { MapMarkerImage } from './specs/MapMarkerImage'
import type { MapMarkerImageSpec, MapViewProps } from './types'

const WHITE = 0xffffffff
const PRESSABLE: string[] = [...PRESSABLE_LAYERS]

const toNativeImage = (spec: MapMarkerImageSpec): MapMarkerImage => ({
  name: spec.name,
  shape: spec.shape,
  size: spec.size,
  fillColor: processColor(spec.fillColor),
  borderColor: spec.borderColor === undefined ? WHITE : processColor(spec.borderColor),
  borderWidth: spec.borderWidth === undefined ? 2 : spec.borderWidth,
  symbol: spec.symbol,
  symbolColor: spec.symbolColor === undefined ? WHITE : processColor(spec.symbolColor),
})

/**
 * A MapLibre Native map. Pan, pinch, rotate and double-tap are the platform map's own. Markers
 * are GeoJSON points drawn by style layers (clustered when `cluster` is set); the picked one is
 * drawn above the rest. Read the camera through `onCameraChange` and pass it back as `camera`.
 */
export function MapView(props: MapViewProps) {
  const { mapStyle = OSM_RASTER_STYLE, fallbackStyle = OSM_RASTER_STYLE, fetchStyle, onStyleError, markers, selectedMarkerId, markerImages, cluster, pointPaint, userLocationColor, ref, ...rest } = props
  const host = useRef<NativeMapView>(null)
  useImperativeHandle(ref, () => ({
    locateUser: (zoom) => {
      const view = host.current
      return view ? view.locateUser(zoom) : Promise.resolve('unavailable')
    },
  }), [])
  const base = useMapStyle(mapStyle, fallbackStyle, fetchStyle, onStyleError)
  const styleJSON = useMemo(() => (base ? JSON.stringify(withMarkerLayers(base, { cluster, pointPaint })) : ''), [base, cluster, pointPaint])
  const sources = useMemo(() => {
    const data = markerSources(markers ?? [], selectedMarkerId)
    return [
      { sourceId: MARKERS_SOURCE, geoJSON: JSON.stringify(data.markers) },
      { sourceId: SELECTED_SOURCE, geoJSON: JSON.stringify(data.selected) },
    ]
  }, [markers, selectedMarkerId])
  const images = useMemo(() => (markerImages ?? []).map(toNativeImage), [markerImages])
  return (
    <MapHost
      ref={host}
      {...rest}
      styleJSON={styleJSON}
      sources={sources}
      images={images}
      pressableLayerIds={PRESSABLE}
      userLocationColor={userLocationColor === undefined ? undefined : processColor(userLocationColor)}
    />
  )
}
