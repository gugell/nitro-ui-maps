import { useImperativeHandle, useMemo, useRef } from 'react'
import type { MapEngineViewProps } from '@gugell/nitro-ui-maps'
import { GoogleMapHost } from './host'
import {
  mapStyleJSON,
  nativeClusterStyle,
  nativeImage,
  nativeMarker,
  nativePolygon,
  nativePolyline,
  pointImage,
} from './native'
import type { NativeGoogleMapView } from './specs/NativeGoogleMapView.nitro'
import type { GoogleMapsEngineOptions, GoogleMapsViewProps } from './types'

/** The google-maps engine's view for one configuration: resolved shared options in, Google's map out. */
export function createGoogleMapsView(options: GoogleMapsEngineOptions) {
  function GoogleMapsView(props: MapEngineViewProps<GoogleMapsViewProps>) {
    const {
      mapType = options.mapType ?? 'standard',
      mapId = options.mapId,
      mapStyle = options.mapStyle,
      showsTraffic = options.showsTraffic ?? false,
      showsBuildings = options.showsBuildings ?? true,
      camera,
      markers,
      selectedMarkerId,
      polylines,
      polygons,
      markerIcons,
      pointStyle,
      clustering,
      gestures,
      userLocation,
      insets,
      onPolygonPress,
      // Google's logo is part of its terms: it always shows.
      attribution: _attribution,
      ref,
      ...rest
    } = props
    const host = useRef<NativeGoogleMapView>(null)
    useImperativeHandle(
      ref,
      () => ({
        locateUser: (zoom) => {
          const view = host.current
          return view ? view.locateUser(zoom) : Promise.resolve('unavailable')
        },
      }),
      [],
    )
    const nativeMarkers = useMemo(() => markers.map(nativeMarker), [markers])
    const images = useMemo(() => markerIcons.map(nativeImage), [markerIcons])
    const point = useMemo(() => pointImage(pointStyle), [pointStyle])
    const clusterStyle = useMemo(() => (clustering ? nativeClusterStyle(clustering) : undefined), [clustering])
    const lines = useMemo(() => polylines.map(nativePolyline), [polylines])
    const shapes = useMemo(() => polygons.map(nativePolygon), [polygons])
    const style = useMemo(() => mapStyleJSON(mapStyle), [mapStyle])
    return (
      <GoogleMapHost
        ref={host}
        {...rest}
        markers={nativeMarkers}
        selectedMarkerId={selectedMarkerId ?? undefined}
        images={images}
        pointImage={point}
        clustering={clusterStyle}
        polylines={lines}
        polygons={shapes}
        polygonsPressable={onPolygonPress !== undefined}
        onPolygonPress={onPolygonPress}
        camera={camera ?? undefined}
        insets={insets}
        mapType={mapType}
        mapId={mapId}
        mapStyle={style}
        showsTraffic={showsTraffic}
        showsBuildings={showsBuildings}
        scrollEnabled={gestures.pan}
        zoomEnabled={gestures.zoom}
        rotateEnabled={gestures.rotate}
        pitchEnabled={gestures.pitch}
        showsUserLocation={userLocation.visible}
      />
    )
  }
  return GoogleMapsView
}
