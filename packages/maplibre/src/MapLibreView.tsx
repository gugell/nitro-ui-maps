import { useImperativeHandle, useMemo, useRef } from 'react'
import { processColor } from 'nitro-ui-renderer'
import { useStructuralValue } from '@gugell/nitro-ui-maps'
import type { MapEngineViewProps } from '@gugell/nitro-ui-maps'
import { MapLibreHost } from './host'
import {
  markerLayerFilters,
  markersGeoJSON,
  MARKERS_SOURCE,
  PRESSABLE_LAYERS,
  SELECTED_SOURCE,
  withMarkerLayers,
} from './layers'
import { LINES_SOURCE, lineGroups, linesGeoJSON, pressableLineLayerIds, withLineLayers } from './lines'
import { SHAPE_FILL_LAYER, SHAPES_SOURCE, outlineDashes, shapesGeoJSON, withShapeLayers } from './shapes'
import { nativeImageOf } from './nativeImage'
import { cssColor } from './cssColor'
import { markerLayerPaints } from './paint'
import { OSM_RASTER_STYLE } from './style'
import { useMapStyle } from './useMapStyle'
import { useSourceUpdates } from './useSourceUpdates'
import type { NativeMapView } from './specs/NativeMapView.nitro'
import type { MapLibreEngineOptions, MapLibreViewProps } from './types'

/** The maplibre engine's view for one configuration: resolved shared options in, the native map out. */
export function createMapLibreView(options: MapLibreEngineOptions) {
  const defaultStyle = options.defaultStyle ?? OSM_RASTER_STYLE
  const fallbackStyle = options.fallbackStyle ?? OSM_RASTER_STYLE

  function MapLibreView(props: MapEngineViewProps<MapLibreViewProps>) {
    const {
      mapStyle,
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
      attribution,
      onPolylinePress,
      onPolygonPress,
      ref,
      ...rest
    } = props
    const host = useRef<NativeMapView>(null)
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
    const base = useMapStyle(mapStyle ?? defaultStyle, fallbackStyle, options.fetchStyle, options.onStyleError)
    const paints = useMemo(
      () => markerLayerPaints({ pointStyle, clustering }, options, cssColor),
      [pointStyle, clustering],
    )
    // The line layers the style holds: the same array while the lines need no new cap or dash
    // (a new one would rebuild and reload the style).
    const groups = useStructuralValue(lineGroups(polylines))
    const dashes = useStructuralValue(outlineDashes(polygons))
    const styleJSON = useMemo(
      () =>
        base ? JSON.stringify(withMarkerLayers(withLineLayers(withShapeLayers(base, dashes), groups), paints)) : '',
      [base, dashes, groups, paints],
    )
    const linesJSON = useMemo(() => linesGeoJSON(polylines, cssColor), [polylines])
    const shapesJSON = useMemo(() => shapesGeoJSON(polygons, cssColor), [polygons])
    // Lines and shapes take a tap only while someone listens, so a tap on them otherwise reaches the map.
    const pressLines = onPolylinePress !== undefined
    const pressShapes = onPolygonPress !== undefined
    const pressable = useMemo(
      () => [
        ...PRESSABLE_LAYERS,
        ...(pressLines ? pressableLineLayerIds(groups) : []),
        ...(pressShapes ? [SHAPE_FILL_LAYER] : []),
      ],
      [groups, pressLines, pressShapes],
    )
    // Picking a marker changes a filter and the one-marker source; the source of every marker is
    // rebuilt only when the markers change, from features cached per marker object.
    const markersJSON = useMemo(() => markersGeoJSON(markers, false), [markers])
    const selected = useMemo(
      () => markers.find((marker) => marker.id === selectedMarkerId),
      [markers, selectedMarkerId],
    )
    const selectedJSON = useMemo(() => markersGeoJSON(selected ? [selected] : [], true), [selected])
    const sources = useSourceUpdates([
      { sourceId: MARKERS_SOURCE, geoJSON: markersJSON },
      { sourceId: SELECTED_SOURCE, geoJSON: selectedJSON },
      { sourceId: LINES_SOURCE, geoJSON: linesJSON },
      { sourceId: SHAPES_SOURCE, geoJSON: shapesJSON },
    ])
    const layerFilters = useMemo(
      () => markerLayerFilters(clustering !== null, selected?.id ?? null),
      [clustering, selected],
    )
    const images = useMemo(() => markerIcons.map(nativeImageOf), [markerIcons])
    return (
      <MapLibreHost
        ref={host}
        {...rest}
        styleJSON={styleJSON}
        sources={sources}
        layerFilters={layerFilters}
        images={images}
        pressableLayerIds={pressable}
        onPolylinePress={onPolylinePress}
        onPolygonPress={onPolygonPress}
        camera={camera ?? undefined}
        insets={insets}
        scrollEnabled={gestures.pan}
        zoomEnabled={gestures.zoom}
        rotateEnabled={gestures.rotate}
        pitchEnabled={gestures.pitch}
        showsUserLocation={userLocation.visible}
        userLocationColor={userLocation.color === null ? undefined : processColor(userLocation.color)}
        attributionVisible={attribution}
      />
    )
  }
  return MapLibreView
}
