import { processColor } from 'nitro-ui-renderer'
import type { ResolvedMapMarkerIcon } from '@gugell/nitro-ui-maps'
import type { MapMarkerImage } from './specs/MapMarkerImage'

/** A resolved marker icon as the native image spec: colours as 0xRRGGBBAA, each platform's glyph. */
export const nativeImageOf = (icon: ResolvedMapMarkerIcon): MapMarkerImage => ({
  name: icon.name,
  shape: icon.shape,
  size: icon.size,
  fillColor: processColor(icon.fillColor),
  borderColor: processColor(icon.borderColor),
  borderWidth: icon.borderWidth,
  sfSymbol: icon.glyph?.sfSymbol,
  androidDrawable: icon.glyph?.androidDrawable,
  glyphColor: processColor(icon.glyphColor),
})
