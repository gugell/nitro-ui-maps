// Sample places in Vienna for the demos: public landmarks, and a deterministic spread of points
// around them so clusters have something to group.
import type { MapCoordinate, MapMarker } from '@gugell/nitro-ui-maps'

export const VIENNA: MapCoordinate = { latitude: 48.2085, longitude: 16.3731 }

/** Named landmarks the demos route and draw between. */
export const PLACE = {
  stephansdom: { latitude: 48.2085, longitude: 16.3731 },
  hofburg: { latitude: 48.2065, longitude: 16.3655 },
  rathaus: { latitude: 48.2108, longitude: 16.357 },
  museumsquartier: { latitude: 48.2033, longitude: 16.3586 },
  westbahnhof: { latitude: 48.1966, longitude: 16.338 },
  naschmarkt: { latitude: 48.1985, longitude: 16.363 },
  karlskirche: { latitude: 48.1982, longitude: 16.3718 },
  stadtpark: { latitude: 48.2047, longitude: 16.379 },
  riesenrad: { latitude: 48.2166, longitude: 16.3964 },
  belvedere: { latitude: 48.1915, longitude: 16.3809 },
  hauptbahnhof: { latitude: 48.1851, longitude: 16.3762 },
  schoenbrunn: { latitude: 48.1849, longitude: 16.3122 },
  augarten: { latitude: 48.2237, longitude: 16.3769 },
  volksgarten: { latitude: 48.2092, longitude: 16.3614 },
} satisfies Record<string, MapCoordinate>

export const NEW_YORK: MapCoordinate = { latitude: 40.6413, longitude: -73.7781 }
export const TOKYO: MapCoordinate = { latitude: 35.5494, longitude: 139.7798 }
export const CAPE_TOWN: MapCoordinate = { latitude: -33.9715, longitude: 18.6021 }
export const VIENNA_AIRPORT: MapCoordinate = { latitude: 48.1103, longitude: 16.5697 }

/** The landmarks as markers, and 120 more points spread around the centre for clustering. */
export function sampleMarkers(): MapMarker[] {
  const landmarks = Object.entries(PLACE).map(([id, coordinate]) => ({ id, coordinate }))
  const spread = Array.from({ length: 120 }, (_, i) => {
    const angle = i * 2.399963 // the golden angle: an even spiral
    const distance = 0.004 * Math.sqrt(i + 1)
    return {
      id: `spot-${i}`,
      coordinate: {
        latitude: VIENNA.latitude + distance * Math.sin(angle),
        longitude: VIENNA.longitude + distance * 1.5 * Math.cos(angle),
      },
    }
  })
  return [...landmarks, ...spread]
}
