import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const read = (path: string) => readFileSync(fileURLToPath(new URL(path, import.meta.url)), 'utf8')

// The iOS engine clusters with the Apple Maps engine's ClusterIndex.swift, copied (packages can't
// share Swift sources). `check:native` proves the Kotlin twin merges the same way.
describe('ClusterIndex.swift', () => {
  it('is the same file as the Apple Maps engine’s', () => {
    expect(read('../ios/ClusterIndex.swift')).toBe(read('../../apple-maps/ios/ClusterIndex.swift'))
  })
})
