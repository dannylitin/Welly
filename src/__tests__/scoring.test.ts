import { describe, it, expect } from 'vitest'
import { scorePlaceForRanking } from '../utils/scoring'
import type { ActivityPlace } from '../types/places'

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

describe('scorePlaceForRanking', () => {
  it('gives higher score to open places', () => {
    const open = makeMockPlace({ open_now: true, rating: 4.0 })
    const closed = makeMockPlace({ open_now: false, rating: 4.0 })
    expect(scorePlaceForRanking(open)).toBeGreaterThan(scorePlaceForRanking(closed))
  })

  it('gives higher score to higher rated places', () => {
    const high = makeMockPlace({ rating: 4.8 })
    const low = makeMockPlace({ rating: 3.0 })
    expect(scorePlaceForRanking(high)).toBeGreaterThan(scorePlaceForRanking(low))
  })

  it('gives higher score to places with more reviews', () => {
    const many = makeMockPlace({ rating: 4.0, user_ratings_total: 1000 })
    const few = makeMockPlace({ rating: 4.0, user_ratings_total: 5 })
    expect(scorePlaceForRanking(many)).toBeGreaterThan(scorePlaceForRanking(few))
  })

  it('penalizes farther places', () => {
    const close = makeMockPlace({ rating: 4.0, distance: 1 })
    const far = makeMockPlace({ rating: 4.0, distance: 40 })
    expect(scorePlaceForRanking(close)).toBeGreaterThan(scorePlaceForRanking(far))
  })

  it('returns a number for minimal data', () => {
    const minimal = makeMockPlace({})
    expect(typeof scorePlaceForRanking(minimal)).toBe('number')
  })
})
