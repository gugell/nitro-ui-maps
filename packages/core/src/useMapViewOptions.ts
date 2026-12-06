import { useMemo } from 'react'
import { NO_INSETS } from './defaults'
import { resolveClustering, resolveGestures, resolveMarkerIcons, resolvePointStyle, resolveUserLocation, validMarkers } from './resolve'
import type { MapViewOptions, ResolvedMapViewOptions } from './types/view'

/**
 * `resolveMapViewOptions`, memoized piece by piece: an engine's view gets the same object back for
 * an option that didn't change, so it only redoes the native work an actual change needs. Pass
 * stable inputs (memoized arrays and objects) for that to hold.
 */
export function useMapViewOptions(options: MapViewOptions): ResolvedMapViewOptions {
  const { camera, markers, selectedMarkerId, markerIcons, pointStyle, clustering, gestures, userLocation, insets, attribution, onCameraChange, onMarkerPress, onMapPress } = options
  const resolvedMarkers = useMemo(() => validMarkers(markers), [markers])
  const resolvedIcons = useMemo(() => resolveMarkerIcons(markerIcons), [markerIcons])
  const resolvedPointStyle = useMemo(() => resolvePointStyle(pointStyle), [pointStyle])
  const resolvedClustering = useMemo(() => resolveClustering(clustering), [clustering])
  const resolvedGestures = useMemo(() => resolveGestures(gestures), [gestures])
  const resolvedUserLocation = useMemo(() => resolveUserLocation(userLocation), [userLocation])
  return {
    camera: camera ?? null,
    markers: resolvedMarkers,
    selectedMarkerId: selectedMarkerId ?? null,
    markerIcons: resolvedIcons,
    pointStyle: resolvedPointStyle,
    clustering: resolvedClustering,
    gestures: resolvedGestures,
    userLocation: resolvedUserLocation,
    insets: insets ?? NO_INSETS,
    attribution: attribution !== false,
    onCameraChange,
    onMarkerPress,
    onMapPress,
  }
}
