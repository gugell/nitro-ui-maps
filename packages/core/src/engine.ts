import type {
  MapEngine,
  MapEngineCapabilities,
  MapEngineDefinition,
  MapEngineFilter,
  NoEngineProps,
} from './types/engine'
import type { MapCapabilityOptions } from './types/view'

/** An engine that draws nothing beyond the basics: what capabilities not declared fall back to. */
export const NO_CAPABILITIES: MapEngineCapabilities = {
  clustering: false,
  rotation: false,
  pitch: false,
  userLocation: false,
  glyphs: [],
}

const ENGINE_ID = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/

/**
 * Makes an engine (for engine packages): checks its id, fills undeclared capabilities as off, and
 * freezes it. An engine package exports a factory that calls this once per configuration
 * (`createMapLibreEngine(options)`), so an app holds engines as values.
 */
export function createMapEngine<EngineProps extends object = NoEngineProps>(
  definition: MapEngineDefinition<EngineProps>,
): MapEngine<EngineProps> {
  const { id, name = definition.id, View } = definition
  if (!ENGINE_ID.test(id)) throw new Error(`Map engine id "${id}" must be kebab-case (e.g. "maplibre", "apple-maps")`)
  if (typeof View !== 'function') throw new Error(`Map engine "${id}" has no View`)
  const capabilities: MapEngineCapabilities = Object.freeze({ ...NO_CAPABILITIES, ...definition.capabilities })
  return Object.freeze({ id, name, capabilities, View })
}

/** How much of the filter an engine has: one point per need and per glyph kind it draws. */
function matchScore(engine: MapEngine<object>, filter: MapEngineFilter): number {
  const needs = filter.needs ?? []
  const glyphs = filter.glyphs ?? []
  return (
    needs.filter((need) => engine.capabilities[need]).length +
    glyphs.filter((kind) => engine.capabilities.glyphs.includes(kind)).length
  )
}

/**
 * The engine of `engines` that best fits `filter` (the order of `engines` is the preference: ties
 * go to the earlier one). Undefined only when `engines` is empty: it never filters an engine out,
 * so check the returned engine's `capabilities` for what it lacks.
 */
export function getMapEngine<Engine extends MapEngine<object>>(
  engines: readonly Engine[],
  filter: MapEngineFilter = {},
): Engine | undefined {
  let best: Engine | undefined
  let bestScore = -1
  for (const engine of engines) {
    const score = matchScore(engine, filter)
    if (score > bestScore) [best, bestScore] = [engine, score]
  }
  return best
}

/** The options an engine would ignore, as messages (empty when it draws them all). */
export function unsupportedOptions(options: MapCapabilityOptions, capabilities: MapEngineCapabilities): string[] {
  const messages: string[] = []
  if (options.clustering && !capabilities.clustering)
    messages.push('clustering is not supported: markers show unclustered')
  if (options.gestures.rotate && !capabilities.rotation)
    messages.push('rotation is not supported: the map stays north up')
  if (options.gestures.pitch && !capabilities.pitch) messages.push('pitch is not supported')
  if (options.userLocation.visible && !capabilities.userLocation) messages.push("the user's location is not supported")
  const glyphKinds = new Set(options.markerIcons.flatMap((icon) => (icon.glyph ? Object.keys(icon.glyph) : [])))
  for (const kind of glyphKinds)
    if (!capabilities.glyphs.some((k) => k === kind)) messages.push(`${kind} glyphs are not drawn`)
  return messages
}
