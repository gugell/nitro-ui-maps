// Markers as MapLibre data, not views: every marker is a GeoJSON point in one source, drawn by
// style layers (a symbol layer with the marker's icon, or a circle layer for markers without one),
// clustered when asked. The selected marker is also drawn from a one-marker source above the rest,
// and hidden from the lower layers by their filter, so picking a marker changes a filter and that
// small source, never the source of every marker. Pure: the view sends what these build to native.
import type { MapMarker } from '@gugell/nitro-ui-maps'
import type {
  MapFeatureProperties,
  MapLayer,
  MapLayerFilterData,
  MapStyle,
  MarkerFeature,
  MarkerFeatureCollection,
  MarkerLayerPaints,
} from './types'

/** The (clustered) source of every marker. */
export const MARKERS_SOURCE = 'nitro-maps-markers'
/** The source of the selected marker alone. */
export const SELECTED_SOURCE = 'nitro-maps-selected'

/** Layer ids, bottom to top. */
export const MARKER_LAYERS = {
  clusters: 'nitro-maps-clusters',
  clusterCount: 'nitro-maps-cluster-count',
  points: 'nitro-maps-points',
  icons: 'nitro-maps-icons',
  selectedPoint: 'nitro-maps-selected-point',
  selectedIcon: 'nitro-maps-selected-icon',
} as const

/** Every marker layer a tap is tested against, top first (clusters zoom in, points fire onMarkerPress). */
export const PRESSABLE_LAYERS: readonly string[] = [
  MARKER_LAYERS.selectedIcon,
  MARKER_LAYERS.selectedPoint,
  MARKER_LAYERS.icons,
  MARKER_LAYERS.points,
  MARKER_LAYERS.clusters,
]

const CLUSTERED: ['has', string] = ['has', 'point_count']
const UNCLUSTERED: ['!', ['has', string]] = ['!', CLUSTERED]
const HAS_ICON: ['has', string] = ['has', 'icon']
const NO_ICON: ['!', ['has', string]] = ['!', HAS_ICON]
const ICON_LAYOUT = { 'icon-image': ['get', 'icon'], 'icon-allow-overlap': true, 'icon-ignore-placement': true }

/** The filters of the two layers that draw every marker: unclustered ones, with or without an icon, the selected one left out. */
export function markerFilters(clustered: boolean, selectedId: string | null): Record<'points' | 'icons', unknown[]> {
  const conditions = (icon: unknown[]): unknown[] => [
    ...(clustered ? [UNCLUSTERED] : []),
    icon,
    ...(selectedId === null ? [] : [['!=', ['get', 'markerId'], selectedId]]),
  ]
  const filter = (icon: unknown[]) => {
    const all = conditions(icon)
    return all.length === 1 ? icon : ['all', ...all]
  }
  return { points: filter(NO_ICON), icons: filter(HAS_ICON) }
}

/** The two filters as the native view takes them. */
export function markerLayerFilters(clustered: boolean, selectedId: string | null): MapLayerFilterData[] {
  const filters = markerFilters(clustered, selectedId)
  return [
    { layerId: MARKER_LAYERS.points, filterJSON: JSON.stringify(filters.points) },
    { layerId: MARKER_LAYERS.icons, filterJSON: JSON.stringify(filters.icons) },
  ]
}

// A marker's feature JSON, built once per marker object (and per source): a list that keeps its
// marker objects re-serializes only the markers that are new.
const featureCache = { markers: new WeakMap<MapMarker, string>(), selected: new WeakMap<MapMarker, string>() }

const featureJSON = (marker: MapMarker, selected: boolean): string => {
  const cache = selected ? featureCache.selected : featureCache.markers
  const cached = cache.get(marker)
  if (cached !== undefined) return cached
  const properties: MapFeatureProperties = { ...marker.properties, markerId: marker.id, selected }
  const icon = selected ? (marker.selectedIcon ?? marker.icon) : marker.icon
  if (icon) properties.icon = icon
  const feature: MarkerFeature = {
    type: 'Feature',
    id: marker.id,
    geometry: { type: 'Point', coordinates: [marker.coordinate.longitude, marker.coordinate.latitude] },
    properties,
  }
  const json = JSON.stringify(feature)
  cache.set(marker, json)
  return json
}

/** A source's GeoJSON: these markers as point features (`selected` marks the one-marker source's). */
export function markersGeoJSON(markers: readonly MapMarker[], selected: boolean): string {
  let json = '{"type":"FeatureCollection","features":['
  for (let i = 0; i < markers.length; i++) json += (i === 0 ? '' : ',') + featureJSON(markers[i] as MapMarker, selected)
  return json + ']}'
}

/** The marker layers, bottom to top (the lower two with no marker selected). */
export function markerLayers(paints: MarkerLayerPaints): MapLayer[] {
  const { point, cluster } = paints
  const filters = markerFilters(cluster !== null, null)
  const layers: MapLayer[] = []
  if (cluster) {
    layers.push(
      {
        id: MARKER_LAYERS.clusters,
        type: 'circle',
        source: MARKERS_SOURCE,
        filter: CLUSTERED,
        paint: cluster.circle.paint ?? {},
        layout: cluster.circle.layout ?? {},
      },
      {
        id: MARKER_LAYERS.clusterCount,
        type: 'symbol',
        source: MARKERS_SOURCE,
        filter: CLUSTERED,
        paint: cluster.count.paint ?? {},
        layout: cluster.count.layout ?? {},
      },
    )
  }
  const pointPaint = point.paint ?? {}
  const pointLayout = point.layout ?? {}
  layers.push(
    {
      id: MARKER_LAYERS.points,
      type: 'circle',
      source: MARKERS_SOURCE,
      filter: filters.points,
      paint: pointPaint,
      layout: pointLayout,
    },
    { id: MARKER_LAYERS.icons, type: 'symbol', source: MARKERS_SOURCE, filter: filters.icons, layout: ICON_LAYOUT },
    {
      id: MARKER_LAYERS.selectedPoint,
      type: 'circle',
      source: SELECTED_SOURCE,
      filter: NO_ICON,
      paint: pointPaint,
      layout: pointLayout,
    },
    { id: MARKER_LAYERS.selectedIcon, type: 'symbol', source: SELECTED_SOURCE, filter: HAS_ICON, layout: ICON_LAYOUT },
  )
  return layers
}

const EMPTY: MarkerFeatureCollection = { type: 'FeatureCollection', features: [] }

/** The style with the marker sources (empty: the native map fills them) and layers on top of its own. */
export function withMarkerLayers(style: MapStyle, paints: MarkerLayerPaints): MapStyle {
  const cluster = paints.cluster
  const markers = cluster
    ? { type: 'geojson', data: EMPTY, cluster: true, clusterRadius: cluster.radius, clusterMaxZoom: cluster.maxZoom }
    : { type: 'geojson', data: EMPTY }
  return {
    ...style,
    sources: { ...style.sources, [MARKERS_SOURCE]: markers, [SELECTED_SOURCE]: { type: 'geojson', data: EMPTY } },
    layers: [...style.layers, ...markerLayers(paints)],
  }
}
