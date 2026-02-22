import { describe, it, expect } from 'vitest'
import { encodeFilters, decodeFilters, parseShareParams } from '../utils/share'
import { DEFAULT_FILTERS } from '../types/places'

describe('encodeFilters / decodeFilters', () => {
  it('roundtrips default filters', () => {
    const encoded = encodeFilters(DEFAULT_FILTERS)
    const decoded = decodeFilters(encoded)
    expect(decoded).toEqual(DEFAULT_FILTERS)
  })

  it('roundtrips custom filters', () => {
    const custom = {
      ...DEFAULT_FILTERS,
      environment: 'indoor' as const,
      cost: 'free' as const,
      activityTypes: ['museums' as const, 'libraries' as const],
    }
    const encoded = encodeFilters(custom)
    const decoded = decodeFilters(encoded)
    expect(decoded).toEqual(custom)
  })

  it('returns null for invalid encoded string', () => {
    expect(decodeFilters('not-valid-base64!!!')).toBeNull()
  })
})

describe('parseShareParams', () => {
  it('parses location, radius, and filters', () => {
    const encoded = encodeFilters(DEFAULT_FILTERS)
    const search = `?ll=40.712800,-74.006000&r=20&f=${encoded}`
    const result = parseShareParams(search)
    expect(result.location?.lat).toBeCloseTo(40.7128, 4)
    expect(result.location?.lng).toBeCloseTo(-74.006, 4)
    expect(result.radius).toBe(20)
    expect(result.filters).toEqual(DEFAULT_FILTERS)
  })

  it('defaults radius to 10 if invalid', () => {
    const result = parseShareParams('?r=999')
    expect(result.radius).toBe(10)
  })

  it('returns null location if ll is missing', () => {
    const result = parseShareParams('?r=10')
    expect(result.location).toBeNull()
  })

  it('returns null filters if f is missing', () => {
    const result = parseShareParams('?ll=40,-74&r=10')
    expect(result.filters).toBeNull()
  })
})
