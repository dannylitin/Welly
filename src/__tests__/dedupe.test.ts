import { describe, it, expect } from 'vitest'
import { dedupeByPlaceId } from '../utils/dedupe'
import type { ActivityPlace } from '../types/places'

function makeMockPlace(id: string, name: string): ActivityPlace {
  return {
    place_id: id,
    name,
    location: { lat: 0, lng: 0 },
    types: [],
    bucket: 'parks_hikes',
    environment: 'outdoor',
    costInfo: { label: 'Free (likely)', category: 'free' },
    description: 'Test',
  }
}

describe('dedupeByPlaceId', () => {
  it('removes duplicate place_ids keeping first occurrence', () => {
    const places = [
      makeMockPlace('a', 'Park A'),
      makeMockPlace('b', 'Park B'),
      makeMockPlace('a', 'Park A duplicate'),
      makeMockPlace('c', 'Park C'),
      makeMockPlace('b', 'Park B duplicate'),
    ]

    const result = dedupeByPlaceId(places)
    expect(result).toHaveLength(3)
    expect(result[0].name).toBe('Park A')
    expect(result[1].name).toBe('Park B')
    expect(result[2].name).toBe('Park C')
  })

  it('returns empty array for empty input', () => {
    expect(dedupeByPlaceId([])).toEqual([])
  })

  it('returns same array if no duplicates', () => {
    const places = [
      makeMockPlace('x', 'Place X'),
      makeMockPlace('y', 'Place Y'),
    ]
    expect(dedupeByPlaceId(places)).toHaveLength(2)
  })
})
