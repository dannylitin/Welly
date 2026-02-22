import { describe, it, expect } from 'vitest'
import { applyFilters } from '../utils/filters'
import type { ActivityPlace, Filters } from '../types/places'
import { DEFAULT_FILTERS } from '../types/places'

function makeMockPlace(overrides: Partial<ActivityPlace> = {}): ActivityPlace {
  return {
    place_id: 'test',
    name: 'Test Place',
    location: { lat: 0, lng: 0 },
    types: [],
    bucket: 'parks_hikes',
    environment: 'outdoor',
    costInfo: { label: 'Free (likely)', category: 'free' },
    description: 'Test',
    ...overrides,
  }
}

describe('applyFilters', () => {
  it('returns all places with default filters', () => {
    const places = [
      makeMockPlace({ place_id: 'a' }),
      makeMockPlace({ place_id: 'b', bucket: 'museums', environment: 'indoor' }),
    ]
    const result = applyFilters(places, DEFAULT_FILTERS)
    expect(result).toHaveLength(2)
  })

  it('filters by environment', () => {
    const places = [
      makeMockPlace({ place_id: 'a', environment: 'outdoor' }),
      makeMockPlace({ place_id: 'b', environment: 'indoor' }),
      makeMockPlace({ place_id: 'c', environment: 'both' }),
    ]
    const filters: Filters = { ...DEFAULT_FILTERS, environment: 'outdoor' }
    const result = applyFilters(places, filters)
    expect(result).toHaveLength(2) // outdoor + both
    expect(result.map((p) => p.place_id)).toContain('a')
    expect(result.map((p) => p.place_id)).toContain('c')
  })

  it('filters by cost = free', () => {
    const places = [
      makeMockPlace({ place_id: 'a', costInfo: { label: 'Free (likely)', category: 'free' } }),
      makeMockPlace({ place_id: 'b', costInfo: { label: '$$', category: 'paid' } }),
      makeMockPlace({ place_id: 'c', costInfo: { label: 'Paid/Unknown', category: 'unknown' } }),
    ]
    const filters: Filters = { ...DEFAULT_FILTERS, cost: 'free' }
    const result = applyFilters(places, filters)
    expect(result).toHaveLength(1)
    expect(result[0].place_id).toBe('a')
  })

  it('filters by cost = paid', () => {
    const places = [
      makeMockPlace({ place_id: 'a', costInfo: { label: 'Free (likely)', category: 'free' } }),
      makeMockPlace({ place_id: 'b', costInfo: { label: '$$', category: 'paid' } }),
    ]
    const filters: Filters = { ...DEFAULT_FILTERS, cost: 'paid' }
    const result = applyFilters(places, filters)
    expect(result).toHaveLength(1)
    expect(result[0].place_id).toBe('b')
  })

  it('filters by activity type', () => {
    const places = [
      makeMockPlace({ place_id: 'a', bucket: 'parks_hikes' }),
      makeMockPlace({ place_id: 'b', bucket: 'museums' }),
      makeMockPlace({ place_id: 'c', bucket: 'libraries' }),
    ]
    const filters: Filters = { ...DEFAULT_FILTERS, activityTypes: ['museums', 'libraries'] }
    const result = applyFilters(places, filters)
    expect(result).toHaveLength(2)
    expect(result.map((p) => p.place_id).sort()).toEqual(['b', 'c'])
  })

  it('combines multiple filters', () => {
    const places = [
      makeMockPlace({
        place_id: 'a',
        bucket: 'parks_hikes',
        environment: 'outdoor',
        costInfo: { label: 'Free (likely)', category: 'free' },
      }),
      makeMockPlace({
        place_id: 'b',
        bucket: 'museums',
        environment: 'indoor',
        costInfo: { label: '$$', category: 'paid' },
      }),
      makeMockPlace({
        place_id: 'c',
        bucket: 'parks_hikes',
        environment: 'outdoor',
        costInfo: { label: '$$', category: 'paid' },
      }),
    ]
    const filters: Filters = {
      ...DEFAULT_FILTERS,
      environment: 'outdoor',
      cost: 'free',
      activityTypes: ['parks_hikes'],
    }
    const result = applyFilters(places, filters)
    expect(result).toHaveLength(1)
    expect(result[0].place_id).toBe('a')
  })

  it('returns empty array if no places match', () => {
    const places = [
      makeMockPlace({ place_id: 'a', environment: 'indoor' }),
    ]
    const filters: Filters = { ...DEFAULT_FILTERS, environment: 'outdoor' }
    const result = applyFilters(places, filters)
    expect(result).toHaveLength(0)
  })
})
