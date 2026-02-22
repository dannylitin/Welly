import type { ActivityPlace } from '../types/places'

/**
 * Score a place for ranking in results and "Surprise Me".
 * Higher = better.
 */
export function scorePlaceForRanking(place: ActivityPlace): number {
  let score = 0

  // Prefer open now
  if (place.open_now === true) score += 20

  // Rating (0-5) → max 25 points
  if (place.rating) score += place.rating * 5

  // Review count (log-scaled) → up to ~20 points
  if (place.user_ratings_total && place.user_ratings_total > 0) {
    score += Math.min(Math.log10(place.user_ratings_total) * 5, 20)
  }

  // Distance penalty (closer is better) → up to 15 points subtracted
  if (place.distance !== undefined) {
    score -= Math.min(place.distance * 0.3, 15)
  }

  return score
}

/**
 * Score for "Surprise Me" — same factors but returns normalized.
 */
export function scorePlaceForSurprise(place: ActivityPlace): number {
  return scorePlaceForRanking(place)
}
