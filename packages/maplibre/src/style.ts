// The map's style: an object, or a URL to a style document. A URL is read here (not by the
// native map) so the marker sources and layers can be added to it before the map draws it.
import type { MapStyle, MapStyleFetch } from './style.types'

/** The default: OpenStreetMap's raster tiles. Mind the OSM tile usage policy for production traffic. */
export const OSM_RASTER_STYLE: MapStyle = {
  version: 8,
  glyphs: 'https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf',
  sources: {
    osm: {
      type: 'raster',
      tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
      tileSize: 256,
      attribution: '© OpenStreetMap contributors',
    },
  },
  layers: [{ id: 'osm-tiles', type: 'raster', source: 'osm' }],
}

const isStyle = (value: unknown): value is MapStyle => {
  if (typeof value !== 'object' || value === null) return false
  const style = value as Partial<MapStyle>
  return (
    style.version === 8 && typeof style.sources === 'object' && style.sources !== null && Array.isArray(style.layers)
  )
}

/** A style URL's document; rejects when it can't be read or isn't a version 8 style. */
export async function loadStyle(url: string, fetchStyle: MapStyleFetch): Promise<MapStyle> {
  const response = await fetchStyle(url)
  if (!response.ok) throw new Error(`Map style ${url} answered ${response.status}`)
  const body: unknown = await response.json()
  if (!isStyle(body)) throw new Error(`Map style ${url} is not a MapLibre style (version 8)`)
  return body
}
