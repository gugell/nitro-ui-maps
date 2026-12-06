import { useEffect, useRef, useState } from 'react'
import { loadStyle } from './style'
import type { MapStyle, MapStyleFetch, MapStyleInput } from './style.types'

const globalFetch: MapStyleFetch = (url) => fetch(url)

/**
 * The style document to draw: the object as given, or the URL's once read (null until then).
 * A URL that can't be read draws `fallback` and is reported through `onError`.
 */
export function useMapStyle(input: MapStyleInput, fallback: MapStyle, fetchStyle: MapStyleFetch | undefined, onError: ((error: Error) => void) | undefined): MapStyle | null {
  const [loaded, setLoaded] = useState<MapStyle | null>(null)
  const report = useRef(onError)
  report.current = onError
  const reader = useRef(fetchStyle)
  reader.current = fetchStyle
  const url = typeof input === 'string' ? input : null
  useEffect(() => {
    if (url === null) return
    let current = true
    setLoaded(null)
    loadStyle(url, reader.current ?? globalFetch).then(
      (style) => { if (current) setLoaded(style) },
      (error: unknown) => {
        if (!current) return
        setLoaded(fallback)
        report.current?.(error instanceof Error ? error : new Error(String(error)))
      },
    )
    return () => { current = false }
  }, [url, fallback])
  return typeof input === 'string' ? loaded : input
}
