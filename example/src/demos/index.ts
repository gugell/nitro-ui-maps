// The use cases the example shows, each on every engine the platform has.
import {
  circleLine,
  circlePath,
  circleShape,
  dashedLine,
  dottedLine,
  flightLine,
  polygonLine,
  polygonShape,
  regionLine,
  regionShape,
  routeLine,
  trafficLine,
  walkingLine,
} from '@gugell/nitro-ui-maps'
import type { MapPolygon, MapPolyline } from '@gugell/nitro-ui-maps'
import { CAPE_TOWN, NEW_YORK, PLACE, TOKYO, VIENNA, VIENNA_AIRPORT, sampleMarkers } from '../places'
import type { Demo } from './demo.types'

const PRESSED = '#111111'

/** A pressed line: thick and black, so a press shows on every engine. */
const highlightLine = (line: MapPolyline, pressedId: string | null): MapPolyline =>
  line.id === pressedId ? { ...line, color: PRESSED, segmentColors: undefined, width: 10 } : line

/** A pressed shape: filled darker with a black outline. */
const highlightShape = (shape: MapPolygon, pressedId: string | null): MapPolygon =>
  shape.id === pressedId ? { ...shape, fillColor: PRESSED, fillOpacity: 0.45, strokeColor: PRESSED } : shape

const MARKERS = sampleMarkers()

/** The Ring road, clockwise from the Opera. */
const RING = [
  { latitude: 48.2026, longitude: 16.3689 },
  { latitude: 48.2041, longitude: 16.3616 },
  { latitude: 48.2087, longitude: 16.3587 },
  { latitude: 48.2141, longitude: 16.3608 },
  { latitude: 48.2155, longitude: 16.3687 },
  { latitude: 48.2128, longitude: 16.3794 },
  { latitude: 48.2055, longitude: 16.3807 },
  { latitude: 48.2026, longitude: 16.3689 },
]

/** The Prater's main meadow, with a pond cut out. */
const PRATER = [
  { latitude: 48.2175, longitude: 16.3985 },
  { latitude: 48.2128, longitude: 16.4185 },
  { latitude: 48.2025, longitude: 16.4245 },
  { latitude: 48.2068, longitude: 16.4045 },
]
const POND = circlePath({ latitude: 48.2105, longitude: 16.4105 }, 250, 24)

export const DEMOS: readonly Demo[] = [
  {
    id: 'markers',
    title: 'Markers',
    description: '134 markers, clustered; tap a cluster to zoom, a marker to select it.',
    camera: { ...VIENNA, zoom: 12 },
    content: () => ({ markers: MARKERS, clustering: true }),
  },
  {
    id: 'route',
    title: 'Directions',
    description: 'routeLine with a white border, then walkingLine to the park.',
    camera: { latitude: 48.2015, longitude: 16.3605, zoom: 12.6 },
    content: (pressed) => ({
      markers: [
        { id: 'from', coordinate: PLACE.westbahnhof },
        { id: 'to', coordinate: PLACE.stadtpark },
      ],
      polylines: [
        routeLine('route', [PLACE.westbahnhof, PLACE.museumsquartier, PLACE.hofburg, PLACE.stephansdom], {
          color: '#1777F2',
        }),
        walkingLine('walk', [PLACE.stephansdom, PLACE.stadtpark], { color: '#4B5563' }),
      ].map((line) => highlightLine(line, pressed)),
    }),
  },
  {
    id: 'traffic',
    title: 'Traffic',
    description: 'trafficLine round the Ring: free, slow, heavy and stopped stretches.',
    camera: { latitude: 48.209, longitude: 16.3697, zoom: 13.1 },
    content: (pressed) => ({
      polylines: [trafficLine('ring', RING, ['free', 'free', 'slow', 'heavy', 'stopped', 'slow', 'free'])].map((line) =>
        highlightLine(line, pressed),
      ),
    }),
  },
  {
    id: 'flights',
    title: 'Flights',
    description: 'flightLine follows the great circle: dashed, from Vienna.',
    camera: { latitude: 20, longitude: 30, zoom: 0 },
    content: (pressed) => ({
      markers: [
        { id: 'vie', coordinate: VIENNA_AIRPORT },
        { id: 'jfk', coordinate: NEW_YORK },
        { id: 'hnd', coordinate: TOKYO },
        { id: 'cpt', coordinate: CAPE_TOWN },
      ],
      polylines: [
        flightLine('to-new-york', VIENNA_AIRPORT, NEW_YORK, { color: '#7C3AED' }),
        flightLine('to-tokyo', VIENNA_AIRPORT, TOKYO, { color: '#DB2777' }),
        flightLine('to-cape-town', VIENNA_AIRPORT, CAPE_TOWN, { color: '#0891B2' }),
      ].map((line) => highlightLine(line, pressed)),
    }),
  },
  {
    id: 'zones',
    title: 'Zones',
    description: 'Filled shapes: a delivery radius, a park with a pond cut out, a district. Tap one.',
    camera: { latitude: 48.204, longitude: 16.381, zoom: 11.4 },
    content: (pressed) => ({
      markers: [{ id: 'kitchen', coordinate: PLACE.stephansdom }],
      polygons: [
        regionShape(
          'district',
          { latitude: 48.1925, longitude: 16.3475, latitudeDelta: 0.012, longitudeDelta: 0.022 },
          { fillColor: '#F59E0B', fillOpacity: 0.2, strokeWidth: 1 },
        ),
        circleShape('delivery', PLACE.stephansdom, 1500, {
          fillColor: '#16A34A',
          fillOpacity: 0.15,
          strokePattern: 'dashed',
          strokeWidth: 3,
        }),
        polygonShape('prater', PRATER, { fillColor: '#2563EB', fillOpacity: 0.3, holes: [POND] }),
      ].map((shape) => highlightShape(shape, pressed)),
    }),
  },
  {
    id: 'outlines',
    title: 'Outlines',
    description: 'circleLine, polygonLine and regionLine, with dashed and dotted lines.',
    camera: { latitude: 48.207, longitude: 16.374, zoom: 12.3 },
    content: (pressed) => ({
      polylines: [
        circleLine('radius', PLACE.karlskirche, 700, { color: '#7C3AED', pattern: 'dashed' }),
        polygonLine('ring', RING, { color: '#DC2626', width: 3 }),
        regionLine(
          'area',
          { latitude: 48.2135, longitude: 16.3585, latitudeDelta: 0.008, longitudeDelta: 0.012 },
          { color: '#0891B2', pattern: 'dotted' },
        ),
        dashedLine('canal', [PLACE.augarten, PLACE.riesenrad], { color: '#2563EB', width: 5 }),
        dottedLine('stroll', [PLACE.belvedere, PLACE.hauptbahnhof], { color: '#4B5563', width: 5 }),
      ].map((line) => highlightLine(line, pressed)),
    }),
  },
]
