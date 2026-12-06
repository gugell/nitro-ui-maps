import type { MapEngine, MapEngineCapabilities, MapEngineDefinition, NoEngineProps } from './types/engine'
import type { MapCapabilityOptions } from './types/view'

/** An engine that draws nothing beyond the basics: what capabilities not declared fall back to. */
export const NO_CAPABILITIES: MapEngineCapabilities = { clustering: false, rotation: false, pitch: false, userLocation: false, glyphs: [] }

const ENGINE_ID = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/

/**
 * Makes an engine: checks its id, fills undeclared capabilities as off, and freezes it. Engine
 * packages export a factory that calls this once per configuration (`maplibre(options)`), so an
 * app holds engines as values and swaps them without touching its screens.
 */
export function defineMapEngine<EngineProps extends object = NoEngineProps>(definition: MapEngineDefinition<EngineProps>): MapEngine<EngineProps> {
  if (!ENGINE_ID.test(definition.id)) throw new Error(`Map engine id "${definition.id}" must be kebab-case (e.g. "maplibre", "apple-maps")`)
  if (typeof definition.View !== 'function' && typeof definition.View !== 'object') throw new Error(`Map engine "${definition.id}" has no View`)
  const capabilities: MapEngineCapabilities = Object.freeze({ ...NO_CAPABILITIES, ...definition.capabilities })
  return Object.freeze({ id: definition.id, capabilities, View: definition.View })
}

/** The options an engine would ignore, as messages (empty when it draws them all). */
export function unsupportedOptions(options: MapCapabilityOptions, capabilities: MapEngineCapabilities): string[] {
  const messages: string[] = []
  if (options.clustering && !capabilities.clustering) messages.push('clustering is not supported: markers show unclustered')
  if (options.gestures.rotate && !capabilities.rotation) messages.push('rotation is not supported: the map stays north up')
  if (options.gestures.pitch && !capabilities.pitch) messages.push('pitch is not supported')
  if (options.userLocation.visible && !capabilities.userLocation) messages.push("the user's location is not supported")
  const glyphKinds = new Set(options.markerIcons.flatMap((icon) => (icon.glyph ? Object.keys(icon.glyph) : [])))
  for (const kind of glyphKinds) if (!capabilities.glyphs.some((k) => k === kind)) messages.push(`${kind} glyphs are not drawn`)
  return messages
}
