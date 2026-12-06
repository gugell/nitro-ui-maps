import type { ReactNode } from 'react'
import type { MapEngine } from './engine'

/** An engine a MapProvider can hold: one whose own props are all optional, else `never`. */
export type ProvidableMapEngine<EngineProps extends object> =
  Partial<EngineProps> extends EngineProps ? MapEngine<EngineProps> : never

export interface MapProviderProps<EngineProps extends object> {
  readonly engine: ProvidableMapEngine<EngineProps>
  readonly children?: ReactNode
}
