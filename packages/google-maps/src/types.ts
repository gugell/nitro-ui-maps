import type { GoogleMapType } from './specs/GoogleMapType'

export type { GoogleMapType }

/** One rule of a style JSON from the Google Maps styling wizard (`featureType`, `elementType`, `stylers`). */
export type GoogleMapStyleRule = Readonly<Record<string, unknown>>

/** A map style: the wizard's JSON as text, or its rules as values. */
export type GoogleMapStyle = string | readonly GoogleMapStyleRule[]

/** How Google's map looks: per engine (`createGoogleMapsEngine(options)`), and per view to override it. */
export interface GoogleMapsLook {
  /** `standard` (default), `satellite`, `hybrid` (imagery with roads and labels) or `terrain`. */
  readonly mapType?: GoogleMapType
  /**
   * A map id from the Google Cloud console, for cloud-based styling. Read when the map is created:
   * changing it later recreates the map.
   */
  readonly mapId?: string
  /** A style JSON (the styling wizard's), applied over the map; ignored where a `mapId` styles it. */
  readonly mapStyle?: GoogleMapStyle
  /** Google's live traffic on roads. Off by default. */
  readonly showsTraffic?: boolean
  /** 3D buildings when the map is tilted. On by default. */
  readonly showsBuildings?: boolean
}

/** How the Google Maps engine is configured, once per `createGoogleMapsEngine(options)`. */
export type GoogleMapsEngineOptions = GoogleMapsLook

/** The props only the google-maps engine's views take: the look, over the engine's. */
export type GoogleMapsViewProps = GoogleMapsLook
