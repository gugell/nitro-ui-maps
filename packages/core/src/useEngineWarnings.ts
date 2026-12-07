import { useEffect } from 'react'
import { unsupportedOptions } from './engine'
import type { MapEngineCapabilities } from './types/engine'
import type { MapCapabilityOptions } from './types/view'

const warned = new Set<string>()

/** Warns once per engine and message about options the engine ignores. */
export function useEngineWarnings(
  engineId: string,
  capabilities: MapEngineCapabilities,
  options: MapCapabilityOptions,
): void {
  const { clustering, gestures, userLocation, markerIcons, polylines, onPolylinePress, polygons, onPolygonPress } =
    options
  useEffect(() => {
    const used = {
      clustering,
      gestures,
      userLocation,
      markerIcons,
      polylines,
      onPolylinePress,
      polygons,
      onPolygonPress,
    }
    for (const message of unsupportedOptions(used, capabilities)) {
      const key = `${engineId}: ${message}`
      if (warned.has(key)) continue
      warned.add(key)
      console.warn(`[nitro-ui-maps] ${key}`)
    }
  }, [
    engineId,
    capabilities,
    clustering,
    gestures,
    userLocation,
    markerIcons,
    polylines,
    onPolylinePress,
    polygons,
    onPolygonPress,
  ])
}
