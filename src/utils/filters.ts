import type { ActivityPlace, Filters } from '../types/places'

/**
 * Apply filters to a list of places.
 */
export function applyFilters(
  places: ActivityPlace[],
  filters: Filters
): ActivityPlace[] {
  return places.filter((place) => {
    // Environment filter
    if (filters.environment !== 'all') {
      if (place.environment !== filters.environment && place.environment !== 'both') {
        return false
      }
    }

    // Cost filter
    if (filters.cost === 'free') {
      if (place.costInfo.category !== 'free') return false
    } else if (filters.cost === 'paid') {
      if (place.costInfo.category === 'free') return false
    }

    // Activity type filter — place must match at least one selected bucket
    if (filters.activityTypes.length > 0) {
      if (!filters.activityTypes.includes(place.bucket)) return false
    }

    return true
  })
}
