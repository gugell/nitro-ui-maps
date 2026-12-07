import { useMemo } from 'react'
import { NO_INSETS } from './defaults'
import {
  resolveClustering,
  resolveGestures,
  resolveMarkerIcons,
  resolvePointStyle,
  resolveUserLocation,
  validMarkers,
} from './resolve'
import { resolvePolygons } from './polygons'
import { resolvePolylines } from './polylines'
import { useLatestCallback, useStructuralValue } from './stable'
import type { MapViewOptions, ResolvedMapViewOptions } from './types/view'

/**
 * `resolveMapViewOptions` for a component, keeping identities stable so an engine's view redoes
 * native work only for what changed:
 * - small options (camera, styles, clustering, gestures, user location, insets, icons) are compared
 *   by content, so writing them inline costs nothing;
 * - callbacks are one function each for the view's life, calling the latest one passed;
 * - markers, polylines and polygons are compared by identity (lists can be large): memoize the arrays.
 */
export function useMapViewOptions(options: MapViewOptions): ResolvedMapViewOptions {
  const camera = useStructuralValue(options.camera)
  const markerIcons = useStructuralValue(options.markerIcons)
  const pointStyle = useStructuralValue(options.pointStyle)
  const clustering = useStructuralValue(options.clustering)
  const gestures = useStructuralValue(options.gestures)
  const userLocation = useStructuralValue(options.userLocation)
  const insets = useStructuralValue(options.insets)
  const onCameraChange = useLatestCallback(options.onCameraChange)
  const onMarkerPress = useLatestCallback(options.onMarkerPress)
  const onMapPress = useLatestCallback(options.onMapPress)
  const onPolylinePress = useLatestCallback(options.onPolylinePress)
  const onPolygonPress = useLatestCallback(options.onPolygonPress)
  const polygons = useMemo(() => resolvePolygons(options.polygons), [options.polygons])
  const polylines = useMemo(() => resolvePolylines(options.polylines), [options.polylines])
  const markers = useMemo(() => validMarkers(options.markers), [options.markers])
  const resolvedIcons = useMemo(() => resolveMarkerIcons(markerIcons), [markerIcons])
  const resolvedPointStyle = useMemo(() => resolvePointStyle(pointStyle), [pointStyle])
  const resolvedClustering = useMemo(() => resolveClustering(clustering), [clustering])
  const resolvedGestures = useMemo(() => resolveGestures(gestures), [gestures])
  const resolvedUserLocation = useMemo(() => resolveUserLocation(userLocation), [userLocation])
  return {
    camera: camera ?? null,
    markers,
    selectedMarkerId: options.selectedMarkerId ?? null,
    polylines,
    polygons,
    markerIcons: resolvedIcons,
    pointStyle: resolvedPointStyle,
    clustering: resolvedClustering,
    gestures: resolvedGestures,
    userLocation: resolvedUserLocation,
    insets: insets ?? NO_INSETS,
    attribution: options.attribution !== false,
    onCameraChange,
    onMarkerPress,
    onMapPress,
    onPolylinePress,
    onPolygonPress,
  }
}
