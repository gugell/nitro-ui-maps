// Markers as MapLibre data, not views: every marker is a GeoJSON point in one source, drawn by
// style layers (a symbol layer with the marker's icon, or a circle layer for markers without one),
// clustered when asked. The selected marker sits in a source of its own above the rest, so a
// cluster never swallows it. Pure: the view sends what these build to the native map.
import type { MapMarker } from '@gugell/nitro-ui-maps'
import type { MapFeatureProperties, MapLayer, MapMarkerSources, MapStyle, MarkerFeatureCollection, MarkerLayerPaints } from './types'

/** The clustered source of every marker but the selected one. */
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

const collection = (markers: readonly MapMarker[], selected: boolean): MarkerFeatureCollection => ({
  type: 'FeatureCollection',
  features: markers.map((m) => {
    const properties: MapFeatureProperties = { ...m.properties, markerId: m.id, selected }
    if (m.icon) properties.icon = m.icon
    return { type: 'Feature', id: m.id, geometry: { type: 'Point', coordinates: [m.coordinate.longitude, m.coordinate.latitude] }, properties }
  }),
})

/** The two sources' GeoJSON: every marker but the selected one, and the selected one. */
export function markerSources(markers: readonly MapMarker[], selectedId: string | null): MapMarkerSources {
  return {
    markers: collection(markers.filter((m) => m.id !== selectedId), false),
    selected: collection(markers.filter((m) => m.id === selectedId), true),
  }
}

/** The marker layers, bottom to top. */
export function markerLayers(paints: MarkerLayerPaints): MapLayer[] {
  const { point, cluster } = paints
  const layers: MapLayer[] = []
  if (cluster) {
    layers.push(
      { id: MARKER_LAYERS.clusters, type: 'circle', source: MARKERS_SOURCE, filter: CLUSTERED, paint: cluster.circle.paint ?? {}, layout: cluster.circle.layout ?? {} },
      { id: MARKER_LAYERS.clusterCount, type: 'symbol', source: MARKERS_SOURCE, filter: CLUSTERED, paint: cluster.count.paint ?? {}, layout: cluster.count.layout ?? {} },
    )
  }
  const unclustered = (rest: unknown[]) => (cluster ? ['all', UNCLUSTERED, rest] : rest)
  const pointPaint = point.paint ?? {}
  const pointLayout = point.layout ?? {}
  layers.push(
    { id: MARKER_LAYERS.points, type: 'circle', source: MARKERS_SOURCE, filter: unclustered(NO_ICON), paint: pointPaint, layout: pointLayout },
    { id: MARKER_LAYERS.icons, type: 'symbol', source: MARKERS_SOURCE, filter: unclustered(HAS_ICON), layout: ICON_LAYOUT },
    { id: MARKER_LAYERS.selectedPoint, type: 'circle', source: SELECTED_SOURCE, filter: NO_ICON, paint: pointPaint, layout: pointLayout },
    { id: MARKER_LAYERS.selectedIcon, type: 'symbol', source: SELECTED_SOURCE, filter: HAS_ICON, layout: ICON_LAYOUT },
  )
  return layers
}

const EMPTY: MarkerFeatureCollection = { type: 'FeatureCollection', features: [] }

/** The style with the marker sources (empty: the native map fills them) and layers on top of its own. */
export function withMarkerLayers(style: MapStyle, paints: MarkerLayerPaints): MapStyle {
  const cluster = paints.cluster
  const markers = cluster ? { type: 'geojson', data: EMPTY, cluster: true, clusterRadius: cluster.radius, clusterMaxZoom: cluster.maxZoom } : { type: 'geojson', data: EMPTY }
  return {
    ...style,
    sources: { ...style.sources, [MARKERS_SOURCE]: markers, [SELECTED_SOURCE]: { type: 'geojson', data: EMPTY } },
    layers: [...style.layers, ...markerLayers(paints)],
  }
}
