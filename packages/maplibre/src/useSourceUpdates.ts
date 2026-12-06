import { useLayoutEffect, useRef } from 'react'
import type { MapSourceUpdate } from './types'

/** The sources whose data differs from what was last sent (string identity first, so unchanged memoized JSON costs nothing). */
export function changedSources(sources: readonly MapSourceUpdate[], sent: ReadonlyMap<string, string>): MapSourceUpdate[] {
  return sources.filter((source) => sent.get(source.sourceId) !== source.geoJSON)
}

/**
 * Only the sources whose data changed since the last commit, for the native view (which keeps
 * each source's newest data across style reloads): a pin pick sends the one-marker source, not
 * every marker again. The same array while nothing changes, so the host's setter runs only then.
 */
export function useSourceUpdates(sources: readonly MapSourceUpdate[]): MapSourceUpdate[] {
  const sent = useRef(new Map<string, string>())
  const last = useRef<MapSourceUpdate[]>([])
  const changed = changedSources(sources, sent.current)
  const updates = changed.length === 0 ? last.current : changed
  useLayoutEffect(() => {
    last.current = updates
    for (const source of updates) sent.current.set(source.sourceId, source.geoJSON)
  }, [updates])
  return updates
}
