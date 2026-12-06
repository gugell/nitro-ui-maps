// A camera as a region (centre and span) and back, for callers who think in spans. MapLibre's
// world is 512 points wide at zoom 0 (Web Mercator). Pure.
import type { MapCamera } from './specs/MapCamera'
import type { MapRegion, MapViewSize } from './types'

/** The world's width in points at zoom 0. */
export const WORLD_SIZE = 512
const MIN_SPAN = 1e-6

const mercatorY = (latitude: number) => {
  const lat = (Math.max(-85.05112878, Math.min(85.05112878, latitude)) * Math.PI) / 180
  return Math.log(Math.tan(Math.PI / 4 + lat / 2))
}
const latitudeOf = (y: number) => (Math.atan(Math.sinh(y)) * 180) / Math.PI

/** The region a camera shows in a view of this size (unrotated). */
export function regionForZoom(camera: MapCamera, size: MapViewSize): MapRegion {
  const worldWidth = WORLD_SIZE * 2 ** camera.zoom
  const longitudeDelta = Math.min(360, (size.width / worldWidth) * 360)
  // Half the view's height, in Mercator radians.
  const half = (size.height / worldWidth) * Math.PI
  const y = mercatorY(camera.latitude)
  const latitudeDelta = latitudeOf(y + half) - latitudeOf(y - half)
  return { latitude: camera.latitude, longitude: camera.longitude, latitudeDelta, longitudeDelta }
}

/** The camera that fits a region in a view of this size: its centre, at the zoom where both spans fit. */
export function zoomForRegion(region: MapRegion, size: MapViewSize): MapCamera {
  const byWidth = Math.log2((size.width * 360) / (WORLD_SIZE * Math.max(MIN_SPAN, region.longitudeDelta)))
  const top = mercatorY(region.latitude + region.latitudeDelta / 2)
  const bottom = mercatorY(region.latitude - region.latitudeDelta / 2)
  const byHeight = Math.log2((size.height * 2 * Math.PI) / (WORLD_SIZE * Math.max(MIN_SPAN, top - bottom)))
  return { latitude: region.latitude, longitude: region.longitude, zoom: Math.max(0, Math.min(byWidth, byHeight)) }
}
