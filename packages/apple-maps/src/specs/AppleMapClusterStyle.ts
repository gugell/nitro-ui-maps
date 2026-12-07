/** A cluster's look from `minCount` markers up. Colours are `0xRRGGBBAA`. */
export interface AppleMapClusterStep {
  readonly minCount: number
  readonly diameter: number
  readonly color: number
}

/** How markers merge and how a bubble is drawn: by step, smallest first, with a border and its count. */
export interface AppleMapClusterStyle {
  /** How near, in points, markers merge. */
  readonly radius: number
  /** The last whole zoom that clusters; above it every marker shows. */
  readonly maxZoom: number
  readonly steps: AppleMapClusterStep[]
  readonly borderColor: number
  readonly borderWidth: number
  readonly textColor: number
  readonly textSize: number
}
