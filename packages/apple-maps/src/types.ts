import type { AppleMapColorScheme, AppleMapType } from './specs/AppleMapType'

export type { AppleMapColorScheme, AppleMapType }

/** How Apple's map looks: per engine (`createAppleMapsEngine(options)`), and per view to override it. */
export interface AppleMapsLook {
  /** `standard` (default), `mutedStandard` (quieter, lets your data stand out), `satellite`, `hybrid`. */
  readonly mapType?: AppleMapType
  /** Light or dark map; the system's appearance by default. */
  readonly colorScheme?: AppleMapColorScheme
  /** Apple's own places (shops, stations, sights). On by default. */
  readonly showsPointsOfInterest?: boolean
  /** Apple's live traffic on roads. Off by default. */
  readonly showsTraffic?: boolean
}

/** How the Apple Maps engine is configured, once per `createAppleMapsEngine(options)`. */
export type AppleMapsEngineOptions = AppleMapsLook

/** The props only the apple-maps engine's views take: the look, over the engine's. */
export type AppleMapsViewProps = AppleMapsLook
