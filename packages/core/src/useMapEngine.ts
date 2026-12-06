import { useMemo } from 'react'
import { getMapEngine } from './engine'
import { useStableItems, useStructuralValue } from './stable'
import type { MapEngine, MapEngineFilter } from './types/engine'

/**
 * The engine of `engines` that best fits `filter`, as `getMapEngine` picks it, kept across renders
 * (inline arrays and filters are fine). For an app with several engines, e.g. one per platform:
 *
 *   const engine = useMapEngine([appleMaps, maplibre], { needs: ['clustering'] })
 */
export function useMapEngine<Engine extends MapEngine<object>>(
  engines: readonly Engine[],
  filter: MapEngineFilter = {},
): Engine | undefined {
  const candidates = useStableItems(engines)
  const needs = useStructuralValue(filter.needs)
  const glyphs = useStructuralValue(filter.glyphs)
  return useMemo(() => getMapEngine(candidates, { needs, glyphs }), [candidates, needs, glyphs])
}
