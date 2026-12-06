/** A MapLibre layer's `paint` or `layout` object (style-spec expressions allowed). */
export type MapPaint = Readonly<Record<string, unknown>>

/** A MapLibre style layer, as the style document holds it. */
export type MapLayer = Readonly<Record<string, unknown>> & { readonly id: string; readonly type: string }

/** A MapLibre style document (version 8). Typed loosely so any style-spec object fits. */
export type MapStyle = Readonly<Record<string, unknown>> & {
  readonly version: 8
  readonly sources: Readonly<Record<string, unknown>>
  readonly layers: readonly unknown[]
}

/** A style document, or the URL of one. */
export type MapStyleInput = MapStyle | string

/** What reading a style URL needs from a response. */
export interface MapStyleResponse {
  readonly ok: boolean
  readonly status: number
  json(): Promise<unknown>
}

/** Reads a style URL (the runtime's `fetch` by default). */
export type MapStyleFetch = (url: string) => Promise<MapStyleResponse>
