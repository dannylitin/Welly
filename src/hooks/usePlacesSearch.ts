import { useEffect, useRef } from 'react'
import { useAppStore } from '../stores/appStore'
import { searchActivities } from '../lib/places'
import { applyFilters } from '../utils/filters'

/**
 * Triggers a Places search when location, radius, filters, or searchTrigger change.
 * Debounced by 400ms.
 */
export function usePlacesSearch() {
  const location = useAppStore((s) => s.location)
  const radius = useAppStore((s) => s.radius)
  const filters = useAppStore((s) => s.filters)
  const searchTrigger = useAppStore((s) => s.searchTrigger)
  const setResults = useAppStore((s) => s.setResults)
  const setIsLoading = useAppStore((s) => s.setIsLoading)
  const setError = useAppStore((s) => s.setError)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (!location) return

    if (timerRef.current) clearTimeout(timerRef.current)

    timerRef.current = setTimeout(async () => {
      setIsLoading(true)
      setError(null)

      try {
        const buckets = filters.activityTypes.length > 0
          ? filters.activityTypes
          : (['playgrounds', 'parks_hikes', 'museums', 'libraries', 'indoor_play', 'restaurants', 'breweries'] as const)

        const raw = await searchActivities(location, radius, [...buckets])
        const filtered = applyFilters(raw, filters)
        setResults(filtered)
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Search failed'
        setError(msg)
        setResults([])
      } finally {
        setIsLoading(false)
      }
    }, 400)

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [location, radius, filters, searchTrigger, setResults, setIsLoading, setError])
}
