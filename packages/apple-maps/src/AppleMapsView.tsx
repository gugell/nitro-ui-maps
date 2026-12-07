import { useImperativeHandle, useMemo, useRef } from 'react'
import { processColor } from 'nitro-ui-renderer'
import type { MapEngineViewProps } from '@gugell/nitro-ui-maps'
import { AppleMapHost } from './host'
import { nativeClusterStyle, nativeImage, nativeMarker, nativePolygon, nativePolyline, pointImage } from './native'
import type { NativeAppleMapView } from './specs/NativeAppleMapView.nitro'
import type { AppleMapsEngineOptions, AppleMapsViewProps } from './types'

/** The apple-maps engine's view for one configuration: resolved shared options in, MapKit's map out. */
export function createAppleMapsView(options: AppleMapsEngineOptions) {
  function AppleMapsView(props: MapEngineViewProps<AppleMapsViewProps>) {
    const {
      mapType = options.mapType ?? 'standard',
      colorScheme = options.colorScheme ?? 'system',
      showsPointsOfInterest = options.showsPointsOfInterest ?? true,
      showsTraffic = options.showsTraffic ?? false,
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
      // MapKit always shows Apple's legal label: it can't be turned off.
      attribution: _attribution,
      ref,
      ...rest
    } = props
    const host = useRef<NativeAppleMapView>(null)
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
    return (
      <AppleMapHost
        ref={host}
        {...rest}
        markers={nativeMarkers}
        selectedMarkerId={selectedMarkerId ?? undefined}
        images={images}
        pointImage={point}
        clustering={clusterStyle}
        polylines={lines}
        polygons={shapes}
        camera={camera ?? undefined}
        insets={insets}
        mapType={mapType}
        colorScheme={colorScheme}
        showsPointsOfInterest={showsPointsOfInterest}
        showsTraffic={showsTraffic}
        scrollEnabled={gestures.pan}
        zoomEnabled={gestures.zoom}
        rotateEnabled={gestures.rotate}
        pitchEnabled={gestures.pitch}
        showsUserLocation={userLocation.visible}
        userLocationColor={userLocation.color === null ? undefined : processColor(userLocation.color)}
      />
    )
  }
  return AppleMapsView
}
