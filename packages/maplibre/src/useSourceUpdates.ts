import { useState } from 'react'
import type { MapSourceUpdate } from './types'

/** The sources whose data differs from what was last sent (string identity first, so unchanged memoized JSON costs nothing). */
export function changedSources(
  sources: readonly MapSourceUpdate[],
  sent: ReadonlyMap<string, string>,
): MapSourceUpdate[] {
  return sources.filter((source) => sent.get(source.sourceId) !== source.geoJSON)
}

/** What the native view was last given, by source, and that batch. */
interface SourceUpdates {
  readonly updates: MapSourceUpdate[]
  readonly sent: ReadonlyMap<string, string>
}

const NOTHING_SENT: SourceUpdates = { updates: [], sent: new Map() }

const withSent = (
  sent: ReadonlyMap<string, string>,
  updates: readonly MapSourceUpdate[],
): ReadonlyMap<string, string> => {
  const next = new Map(sent)
  for (const source of updates) next.set(source.sourceId, source.geoJSON)
  return next
}

/**
 * Only the sources whose data changed since the last commit, for the native view (which keeps
 * each source's newest data across style reloads): a pin pick sends the one-marker source, not
 * every marker again. The same array while nothing changes, so the host's setter runs only then.
 */
export function useSourceUpdates(sources: readonly MapSourceUpdate[]): MapSourceUpdate[] {
  const [state, setState] = useState<SourceUpdates>(NOTHING_SENT)
  const changed = changedSources(sources, state.sent)
  if (changed.length === 0) return state.updates
  // Recorded during render: React re-renders at once with it, and drops it with a discarded render.
  setState({ updates: changed, sent: withSent(state.sent, changed) })
  return changed
}
