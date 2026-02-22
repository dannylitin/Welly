import { describe, it, expect } from 'vitest'
import { deriveCostInfo } from '../utils/cost'

describe('deriveCostInfo', () => {
  it('marks parks as free (likely)', () => {
    const result = deriveCostInfo(['park', 'point_of_interest'], 'parks_hikes')
    expect(result.category).toBe('free')
    expect(result.label).toBe('Free (likely)')
  })

  it('marks libraries as free (likely)', () => {
    const result = deriveCostInfo(['library', 'point_of_interest'], 'libraries')
    expect(result.category).toBe('free')
    expect(result.label).toBe('Free (likely)')
  })

  it('marks playgrounds without price_level as free (likely)', () => {
    const result = deriveCostInfo(['point_of_interest'], 'playgrounds')
    expect(result.category).toBe('free')
    expect(result.label).toBe('Free (likely)')
  })

  it('does not mark restaurants as free even in playgrounds bucket', () => {
    const result = deriveCostInfo(['restaurant', 'food'], 'playgrounds')
    expect(result.category).toBe('unknown')
    expect(result.label).toBe('Paid/Unknown')
  })

  it('uses price_level when available', () => {
    const result = deriveCostInfo(['restaurant'], 'restaurants', 2)
    expect(result.category).toBe('paid')
    expect(result.label).toBe('$$')
  })

  it('marks price_level 0 as free', () => {
    const result = deriveCostInfo(['restaurant'], 'restaurants', 0)
    expect(result.category).toBe('free')
    expect(result.label).toBe('Free')
  })

  it('falls back to unknown when no signals', () => {
    const result = deriveCostInfo(['establishment'], 'indoor_play')
    expect(result.category).toBe('unknown')
    expect(result.label).toBe('Paid/Unknown')
  })
})
