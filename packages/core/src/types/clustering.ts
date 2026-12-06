import type { ColorValue } from 'nitro-ui-renderer'

/** A cluster's look from `minCount` points up: its diameter in points and fill. */
export interface MapClusterStep {
  readonly minCount: number
  readonly diameter: number
  readonly color: ColorValue
}

/**
 * How close markers merge into counted bubbles. The selected marker is drawn above them (a cluster
 * around it still counts it); a tap on a cluster zooms to where it splits.
 */
export interface MapClusterStyle {
  /** How near, in points, markers merge. */
  readonly radius: number
  /** The last zoom that clusters; above it every marker shows. */
  readonly maxZoom: number
  /** Bubble looks by size, smallest first; the first applies from one point up. */
  readonly steps: readonly MapClusterStep[]
  readonly borderColor: ColorValue
  readonly borderWidth: number
  /** The count's colour and size in points. */
  readonly textColor: ColorValue
  readonly textSize: number
}
