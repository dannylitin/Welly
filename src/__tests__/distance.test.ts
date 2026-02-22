import { describe, it, expect } from 'vitest'
import { haversineDistance, formatDistance, milesToMeters } from '../utils/distance'

describe('haversineDistance', () => {
  it('returns 0 for same point', () => {
    const point = { lat: 40.7128, lng: -74.006 }
    expect(haversineDistance(point, point)).toBeCloseTo(0, 5)
  })

  it('computes distance between NYC and LA (~2451 miles)', () => {
    const nyc = { lat: 40.7128, lng: -74.006 }
    const la = { lat: 34.0522, lng: -118.2437 }
    const dist = haversineDistance(nyc, la)
    expect(dist).toBeGreaterThan(2400)
    expect(dist).toBeLessThan(2500)
  })

  it('computes short distances accurately', () => {
    // ~1 mile apart in Manhattan
    const a = { lat: 40.7484, lng: -73.9857 }
    const b = { lat: 40.7614, lng: -73.9776 }
    const dist = haversineDistance(a, b)
    expect(dist).toBeGreaterThan(0.8)
    expect(dist).toBeLessThan(1.2)
  })

  it('is symmetric', () => {
    const a = { lat: 37.7749, lng: -122.4194 }
    const b = { lat: 34.0522, lng: -118.2437 }
    expect(haversineDistance(a, b)).toBeCloseTo(haversineDistance(b, a), 10)
  })
})

describe('formatDistance', () => {
  it('formats very short distances', () => {
    expect(formatDistance(0.05)).toBe('< 0.1 mi')
  })

  it('formats distances under 10 miles with one decimal', () => {
    expect(formatDistance(3.456)).toBe('3.5 mi')
  })

  it('formats distances >= 10 miles as whole numbers', () => {
    expect(formatDistance(15.7)).toBe('16 mi')
  })
})

describe('milesToMeters', () => {
  it('converts 1 mile to ~1609 meters', () => {
    expect(milesToMeters(1)).toBeCloseTo(1609.344, 1)
  })

  it('converts 0 miles to 0 meters', () => {
    expect(milesToMeters(0)).toBe(0)
  })
})
