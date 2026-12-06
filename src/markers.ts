// Markers as MapLibre data, not views: every marker is a GeoJSON point in one source, drawn by
// style layers (a symbol layer with the marker's image, or a circle layer for markers without
// one), clustered when asked. The picked marker sits in a source of its own above the rest, so a
// cluster never swallows it. Pure: the MapView sends what these build to the native map.
import type {
  MapClusterOptions,
  MapFeatureProperties,
  MapLayer,
  MapMarker,
  MapMarkerLayerOptions,
  MapMarkerSources,
  MapPaint,
  MapStyle,
  MarkerFeatureCollection,
} from './types'

/** The clustered source of every marker but the picked one. */
export const MARKERS_SOURCE = 'nitro-maps-markers'
/** The source of the picked marker alone. */
export const SELECTED_SOURCE = 'nitro-maps-selected'

/** Layer ids, bottom to top. */
export const MARKER_LAYERS = {
  clusters: 'nitro-maps-clusters',
  clusterCount: 'nitro-maps-cluster-count',
  points: 'nitro-maps-points',
  images: 'nitro-maps-images',
  selectedPoint: 'nitro-maps-selected-point',
  selectedImage: 'nitro-maps-selected-image',
} as const

const CLUSTERED: ['has', string] = ['has', 'point_count']
const UNCLUSTERED: ['!', ['has', string]] = ['!', CLUSTERED]
const HAS_IMAGE: ['has', string] = ['has', 'image']
const NO_IMAGE: ['!', ['has', string]] = ['!', HAS_IMAGE]

/** The plain circle a marker without an image gets when no `pointPaint` is given. */
export const DEFAULT_POINT_PAINT: MapPaint = {
  'circle-color': '#7C3AED',
  'circle-radius': 8,
  'circle-stroke-color': '#FFFFFF',
  'circle-stroke-width': 3,
}

const isFiniteCoordinate = (m: MapMarker) =>
  Number.isFinite(m.coordinate.latitude) && Number.isFinite(m.coordinate.longitude) && Math.abs(m.coordinate.latitude) <= 90 && Math.abs(m.coordinate.longitude) <= 180

const collection = (markers: readonly MapMarker[], selected: boolean): MarkerFeatureCollection => ({
  type: 'FeatureCollection',
  features: markers.map((m) => {
    const properties: MapFeatureProperties = { ...m.properties, markerId: m.id, selected }
    if (m.image) properties.image = m.image
    return { type: 'Feature', id: m.id, geometry: { type: 'Point', coordinates: [m.coordinate.longitude, m.coordinate.latitude] }, properties }
  }),
})

/** The two sources' GeoJSON: every valid marker but the picked one, and the picked one. A marker off the globe is dropped. */
export function markerSources(markers: readonly MapMarker[], selectedId: string | null | undefined): MapMarkerSources {
  const valid = markers.filter(isFiniteCoordinate)
  return {
    markers: collection(valid.filter((m) => m.id !== selectedId), false),
    selected: collection(valid.filter((m) => m.id === selectedId), true),
  }
}

const imageLayout = { 'icon-image': ['get', 'image'], 'icon-allow-overlap': true, 'icon-ignore-placement': true }

/** The marker layers, bottom to top, and which of them a tap picks from. */
export function markerLayers(options: MapMarkerLayerOptions): MapLayer[] {
  const pointPaint = options.pointPaint ?? DEFAULT_POINT_PAINT
  const cluster = options.cluster
  const layers: MapLayer[] = []
  if (cluster) {
    layers.push(
      { id: MARKER_LAYERS.clusters, type: 'circle', source: MARKERS_SOURCE, filter: CLUSTERED, paint: cluster.circlePaint },
      { id: MARKER_LAYERS.clusterCount, type: 'symbol', source: MARKERS_SOURCE, filter: CLUSTERED, layout: cluster.countLayout, paint: cluster.countPaint },
    )
  }
  const unclustered = (rest: unknown[]) => (cluster ? ['all', UNCLUSTERED, rest] : rest)
  layers.push(
    { id: MARKER_LAYERS.points, type: 'circle', source: MARKERS_SOURCE, filter: unclustered(NO_IMAGE), paint: pointPaint },
    { id: MARKER_LAYERS.images, type: 'symbol', source: MARKERS_SOURCE, filter: unclustered(HAS_IMAGE), layout: imageLayout },
    { id: MARKER_LAYERS.selectedPoint, type: 'circle', source: SELECTED_SOURCE, filter: NO_IMAGE, paint: pointPaint },
    { id: MARKER_LAYERS.selectedImage, type: 'symbol', source: SELECTED_SOURCE, filter: HAS_IMAGE, layout: imageLayout },
  )
  return layers
}

/** Every marker layer a tap is tested against (clusters zoom in, points fire onMarkerPress). */
export const PRESSABLE_LAYERS: readonly string[] = [
  MARKER_LAYERS.selectedImage,
  MARKER_LAYERS.selectedPoint,
  MARKER_LAYERS.images,
  MARKER_LAYERS.points,
  MARKER_LAYERS.clusters,
]

const emptyCollection: MarkerFeatureCollection = { type: 'FeatureCollection', features: [] }

const markersSource = (cluster: MapClusterOptions | undefined) =>
  cluster ? { type: 'geojson', data: emptyCollection, cluster: true, clusterRadius: cluster.radius, clusterMaxZoom: cluster.maxZoom } : { type: 'geojson', data: emptyCollection }

/** The style with the marker sources (empty: the map fills them) and layers on top of its own. */
export function withMarkerLayers(style: MapStyle, options: MapMarkerLayerOptions): MapStyle {
  return {
    ...style,
    sources: { ...style.sources, [MARKERS_SOURCE]: markersSource(options.cluster), [SELECTED_SOURCE]: { type: 'geojson', data: emptyCollection } },
    layers: [...style.layers, ...markerLayers(options)],
  }
}
