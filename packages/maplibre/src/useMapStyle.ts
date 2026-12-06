import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { loadStyle } from './style'
import type { MapStyle, MapStyleFetch, MapStyleInput } from './style.types'

/** The style read for a URL: a stale one never draws for the next URL. */
interface LoadedStyle {
  readonly url: string
  readonly style: MapStyle
}

/** What the loader calls back into, kept current without restarting a load. */
interface StyleCallbacks {
  readonly fetchStyle: MapStyleFetch | undefined
  readonly onError: ((error: Error) => void) | undefined
}

const globalFetch: MapStyleFetch = (url) => fetch(url)

/**
 * The style document to draw: the object as given, or the URL's once read (null until then).
 * A URL that can't be read draws `fallback` and is reported through `onError`.
 */
export function useMapStyle(
  input: MapStyleInput,
  fallback: MapStyle,
  fetchStyle: MapStyleFetch | undefined,
  onError: ((error: Error) => void) | undefined,
): MapStyle | null {
  const [loaded, setLoaded] = useState<LoadedStyle | null>(null)
  const latest = useRef<StyleCallbacks>({ fetchStyle, onError })
  useLayoutEffect(() => {
    latest.current = { fetchStyle, onError }
  })
  const url = typeof input === 'string' ? input : null
  useEffect(() => {
    if (url === null) return
    let current = true
    loadStyle(url, latest.current.fetchStyle ?? globalFetch).then(
      (style) => {
        if (current) setLoaded({ url, style })
      },
      (error: unknown) => {
        if (!current) return
        setLoaded({ url, style: fallback })
        latest.current.onError?.(error instanceof Error ? error : new Error(String(error)))
      },
    )
    return () => {
      current = false
    }
  }, [url, fallback])
  if (typeof input !== 'string') return input
  return loaded?.url === input ? loaded.style : null
}
