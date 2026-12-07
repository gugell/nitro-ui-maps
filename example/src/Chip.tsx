import { useMemo } from 'react'
import { TapGestureRecognizer, Text, View } from 'nitro-ui-renderer'
import type { ChipProps } from './Chip.types'

/** A pill that can be picked. */
export function Chip({ label, selected, onPress }: ChipProps) {
  const gestures = useMemo(() => {
    const tap = new TapGestureRecognizer()
    tap.onTap = onPress
    return [tap]
  }, [onPress])
  return (
    <View
      gestureRecognizers={gestures}
      style={{ background: selected ? '#7C3AED' : '#FFFFFF', cornerRadius: 16 }}
      layout={{ paddingHorizontal: 14, height: 32, justifyContent: 'center' }}
    >
      <Text fontSize={14} fontWeight="semibold" color={selected ? '#FFFFFF' : '#1F2937'}>
        {label}
      </Text>
    </View>
  )
}
