// Stable identities for what a screen passes inline: an engine's view only redoes native work, and
// only crosses into native, for what really changed.
import { useLayoutEffect, useMemo, useRef } from 'react'

/** A value and the JSON that stands for it. */
interface Keyed<T> {
  readonly key: string
  readonly value: T
}

/** JSON that stands for a small, plain value (no functions, no cycles). */
export const structuralKey = (value: unknown): string => (value === undefined ? 'undefined' : JSON.stringify(value))

/**
 * The same object back while its content is the same: `gestures={{ pitch: false }}` written inline
 * stays one object across renders. For small option objects only; it serializes the value each
 * render (markers stay compared by identity: memoize those).
 */
export function useStructuralValue<T>(value: T): T {
  const kept = useRef<Keyed<T> | null>(null)
  const key = structuralKey(value)
  // Idempotent: a render React throws away leaves an entry equal to what it would compute again.
  if (kept.current === null || kept.current.key !== key) kept.current = { key, value }
  return kept.current.value
}

/**
 * One function for the component's life that calls the latest `callback`, or undefined while there
 * is none: an inline `onCameraChange={…}` doesn't hand native a new function every render.
 */
export function useLatestCallback<Args extends unknown[]>(callback: ((...args: Args) => void) | undefined): ((...args: Args) => void) | undefined {
  const latest = useRef(callback)
  useLayoutEffect(() => {
    latest.current = callback
  })
  const stable = useMemo(() => (...args: Args) => latest.current?.(...args), [])
  return callback ? stable : undefined
}
