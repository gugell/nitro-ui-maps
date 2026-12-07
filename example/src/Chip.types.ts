import type { ReactNode } from 'react'

export interface ChipProps {
  readonly label: string
  readonly selected: boolean
  readonly onPress: () => void
}

export interface ChipRowProps {
  readonly children: ReactNode
}
