/** A cluster's look from `minCount` markers up. Colours are `0xRRGGBBAA`. */
export interface GoogleMapClusterStep {
  readonly minCount: number
  readonly diameter: number
  readonly color: number
}

/** How markers merge into counted bubbles, and how a bubble is drawn. */
export interface GoogleMapClusterStyle {
  /** How near, in points, markers merge. */
  readonly radius: number
  /** The last shared (512-point world) zoom that clusters; above it every marker shows. */
  readonly maxZoom: number
  /** Bubble looks by size, smallest first. */
  readonly steps: GoogleMapClusterStep[]
  readonly borderColor: number
  readonly borderWidth: number
  readonly textColor: number
  /** In points. */
  readonly textSize: number
}
