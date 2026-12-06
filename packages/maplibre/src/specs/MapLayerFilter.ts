/** A style layer's filter: the layer's id and a style-spec filter expression, as JSON. */
export interface MapLayerFilter {
  readonly layerId: string
  readonly filterJSON: string
}
