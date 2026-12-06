// A camera as a region (centre and span) and back, for callers who think in spans. The world is
// 512 points wide at zoom 0 (the vector-map zoom MapCamera counts in, Web Mercator). Pure.
import type { MapCamera, MapRegion, MapViewSize } from './types/geo'

/** The world's width in points at zoom 0. */
export const WORLD_SIZE = 512
const MIN_SPAN = 1e-6
const MAX_LATITUDE = 85.05112878

const mercatorY = (latitude: number) => {
  const lat = (Math.max(-MAX_LATITUDE, Math.min(MAX_LATITUDE, latitude)) * Math.PI) / 180
  return Math.log(Math.tan(Math.PI / 4 + lat / 2))
}
const latitudeOf = (y: number) => (Math.atan(Math.sinh(y)) * 180) / Math.PI

/** The region a camera shows in a view of this size (unrotated). */
export function regionForZoom(camera: MapCamera, size: MapViewSize): MapRegion {
  const worldWidth = WORLD_SIZE * 2 ** camera.zoom
  const longitudeDelta = Math.min(360, (size.width / worldWidth) * 360)
  const half = (size.height / worldWidth) * Math.PI
  const y = mercatorY(camera.latitude)
  return {
    latitude: camera.latitude,
    longitude: camera.longitude,
    latitudeDelta: latitudeOf(y + half) - latitudeOf(y - half),
    longitudeDelta,
  }
}

/** The camera that fits a region in a view of this size: its centre, at the zoom where both spans fit. */
export function zoomForRegion(region: MapRegion, size: MapViewSize): MapCamera {
  const byWidth = Math.log2((size.width * 360) / (WORLD_SIZE * Math.max(MIN_SPAN, region.longitudeDelta)))
  const top = mercatorY(region.latitude + region.latitudeDelta / 2)
  const bottom = mercatorY(region.latitude - region.latitudeDelta / 2)
  const byHeight = Math.log2((size.height * 2 * Math.PI) / (WORLD_SIZE * Math.max(MIN_SPAN, top - bottom)))
  return { latitude: region.latitude, longitude: region.longitude, zoom: Math.max(0, Math.min(byWidth, byHeight)) }
}
