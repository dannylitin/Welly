import { useQuery } from '@tanstack/react-query'
import { fetchPlaceDetails } from '../lib/places'

export function usePlaceDetails(placeId: string | null) {
  return useQuery({
    queryKey: ['placeDetails', placeId],
    queryFn: () => fetchPlaceDetails(placeId!),
    enabled: !!placeId,
    staleTime: 1000 * 60 * 10, // 10 minutes
    retry: 2,
  })
}
