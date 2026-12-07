import { useEngineWarnings } from './useEngineWarnings'
import { useMapViewOptions } from './useMapViewOptions'
import type { MapEngine, MapEngineViewProps } from './types/engine'
import type { MapViewProps } from './types/view'

/**
 * Renders a map on an engine: splits the shared options from layout and engine props, resolves the
 * options, and hands everything to the engine's view. A hook (it calls hooks): only call it at the
 * top of a component.
 */
export function useMapViewElement<EngineProps extends object>(
  engine: MapEngine<EngineProps>,
  props: MapViewProps & EngineProps,
) {
  const {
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
    onCameraChange,
    onMarkerPress,
    onMapPress,
    onPolylinePress,
    onPolygonPress,
    ...rest
  } = props
  const resolved = useMapViewOptions({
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
    onCameraChange,
    onMarkerPress,
    onMapPress,
    onPolylinePress,
    onPolygonPress,
  })
  useEngineWarnings(engine.id, engine.capabilities, resolved)
  // The one cast: `rest` is the layout props, the ref and the engine's own props, but TypeScript
  // types the rest of a generic object as an Omit it can't relate back to EngineProps.
  const viewProps = { ...rest, ...resolved } as MapEngineViewProps<EngineProps>
  const View = engine.View
  return <View {...viewProps} />
}
