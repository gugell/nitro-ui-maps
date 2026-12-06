import { processColor } from 'nitro-ui-renderer'
import type { StyleColor } from './types'

/** Any colour the renderer reads, as the `rgba()` string a MapLibre style takes. */
export const cssColor: StyleColor = (color) => {
  const rgba = processColor(color) >>> 0
  const alpha = Math.round(((rgba & 0xff) / 255) * 1000) / 1000
  return `rgba(${rgba >>> 24}, ${(rgba >>> 16) & 0xff}, ${(rgba >>> 8) & 0xff}, ${alpha})`
}
