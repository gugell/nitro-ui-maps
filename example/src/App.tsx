// One map, every use case, every engine: pick a demo and an engine at the top; the line at the
// bottom says what the demo shows and the last event the map reported.
import { useCallback, useMemo, useState } from 'react'
import { MapView } from '@gugell/nitro-ui-maps'
import type { MapCamera, MapCoordinate } from '@gugell/nitro-ui-maps'
import { Text, View, useSafeAreaInsets } from 'nitro-ui-renderer'
import { Chip } from './Chip'
import type { ChipRowProps } from './Chip.types'
import { DEMOS } from './demos'
import { ENGINES } from './engines'

const format = (value: number) => value.toFixed(4)

/** The item at `index`, else the first (the lists are fixed and never empty). */
function at<Item>(items: readonly Item[], index: number): Item {
  const item = items[index] ?? items[0]
  if (item === undefined) throw new Error('empty list')
  return item
}

export function App() {
  const insets = useSafeAreaInsets()
  const [demoIndex, setDemoIndex] = useState(0)
  const [engineIndex, setEngineIndex] = useState(0)
  const demo = at(DEMOS, demoIndex)
  const engine = at(ENGINES, engineIndex)
  const [camera, setCamera] = useState<MapCamera>(demo.camera)
  const [pressedId, setPressedId] = useState<string | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [event, setEvent] = useState('Tap the map')
  const content = useMemo(() => demo.content(pressedId), [demo, pressedId])

  const pickDemo = (index: number) => {
    const next = DEMOS[index]
    if (!next) return
    setDemoIndex(index)
    setCamera(next.camera)
    setPressedId(null)
    setSelectedId(null)
    setEvent('Tap the map')
  }
  const onPolylinePress = useCallback((id: string) => {
    setPressedId(id)
    setEvent(`onPolylinePress: ${id}`)
  }, [])
  const onPolygonPress = useCallback((id: string) => {
    setPressedId(id)
    setEvent(`onPolygonPress: ${id}`)
  }, [])
  const onMarkerPress = useCallback((id: string) => {
    setSelectedId(id)
    setEvent(`onMarkerPress: ${id}`)
  }, [])
  const onMapPress = useCallback((coordinate: MapCoordinate) => {
    setPressedId(null)
    setSelectedId(null)
    setEvent(`onMapPress: ${format(coordinate.latitude)}, ${format(coordinate.longitude)}`)
  }, [])

  return (
    <View layout={{ flex: 1 }}>
      <MapView
        key={engine.label}
        engine={engine.engine}
        layout={{ flex: 1 }}
        camera={camera}
        onCameraChange={setCamera}
        markers={content.markers}
        selectedMarkerId={selectedId}
        clustering={content.clustering ?? false}
        polylines={content.polylines}
        polygons={content.polygons}
        insets={{ top: insets.top + 136, right: 0, bottom: insets.bottom + 72, left: 0 }}
        onMarkerPress={onMarkerPress}
        onPolylinePress={onPolylinePress}
        onPolygonPress={onPolygonPress}
        onMapPress={onMapPress}
      />
      <View layout={{ position: 'absolute', top: insets.top + 8, left: 0, right: 0, gap: 8 }}>
        <ChipRow>
          {DEMOS.map((item, index) => (
            <Chip key={item.id} label={item.title} selected={index === demoIndex} onPress={() => pickDemo(index)} />
          ))}
        </ChipRow>
        <ChipRow>
          {ENGINES.map((item, index) => (
            <Chip
              key={item.label}
              label={item.label}
              selected={index === engineIndex}
              onPress={() => setEngineIndex(index)}
            />
          ))}
        </ChipRow>
      </View>
      <View
        style={{ background: '#FFFFFF', cornerRadius: 14 }}
        layout={{ position: 'absolute', left: 12, right: 12, bottom: insets.bottom + 12, padding: 12, gap: 4 }}
      >
        <Text fontSize={13} color="#374151">
          {demo.description}
        </Text>
        <Text fontSize={13} fontWeight="semibold" color="#7C3AED">
          {event}
        </Text>
      </View>
    </View>
  )
}

/** Chips in a row, wrapping onto the next line when they run out of room. */
function ChipRow({ children }: ChipRowProps) {
  return <View layout={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: 12 }}>{children}</View>
}
