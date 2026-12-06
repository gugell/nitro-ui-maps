import { describe, expect, it } from 'vitest'
import { DEFAULT_CLUSTER_STYLE, DEFAULT_GESTURES } from './defaults'
import { NO_CAPABILITIES, defineMapEngine, unsupportedOptions } from './engine'
import { resolveMarkerIcons, resolveUserLocation } from './resolve'

const View = () => null

describe('defineMapEngine', () => {
  it('fills undeclared capabilities as off and freezes the engine', () => {
    const engine = defineMapEngine({ id: 'apple-maps', capabilities: { rotation: true }, View })
    expect(engine.capabilities).toEqual({ ...NO_CAPABILITIES, rotation: true })
    expect(Object.isFrozen(engine)).toBe(true)
    expect(Object.isFrozen(engine.capabilities)).toBe(true)
  })

  it('rejects an id that is not kebab-case', () => {
    expect(() => defineMapEngine({ id: 'Apple Maps', View })).toThrow(/kebab-case/)
  })
})

describe('unsupportedOptions', () => {
  it('names each option the engine would ignore', () => {
    const options = {
      clustering: DEFAULT_CLUSTER_STYLE,
      gestures: { ...DEFAULT_GESTURES, pitch: true },
      userLocation: resolveUserLocation(true),
      markerIcons: resolveMarkerIcons([{ name: 'x', shape: 'circle', size: 20, fillColor: 'red', glyph: { sfSymbol: 'star', androidDrawable: 'ic_star' } }]),
    }
    expect(unsupportedOptions(options, { ...NO_CAPABILITIES, rotation: true, glyphs: ['sfSymbol'] })).toEqual([
      'clustering is not supported: markers show unclustered',
      'pitch is not supported',
      "the user's location is not supported",
      'androidDrawable glyphs are not drawn',
    ])
  })

  it('says nothing when the engine draws it all', () => {
    const options = { clustering: null, gestures: DEFAULT_GESTURES, userLocation: resolveUserLocation(false), markerIcons: [] }
    expect(unsupportedOptions(options, { ...NO_CAPABILITIES, rotation: true })).toEqual([])
  })
})
