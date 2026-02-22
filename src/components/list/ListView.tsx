import { useState } from 'react'
import { useAppStore } from '../../stores/appStore'
import { ActivityCard } from './ActivityCard'
import { EmptyState } from './EmptyState'
import { ErrorState } from './ErrorState'
import { CardSkeleton } from '../shared/Skeleton'

const PAGE_SIZE = 20

export function ListView() {
  const results = useAppStore((s) => s.results)
  const isLoading = useAppStore((s) => s.isLoading)
  const error = useAppStore((s) => s.error)
  const setSelectedPlaceId = useAppStore((s) => s.setSelectedPlaceId)
  const [highlightedId, setHighlightedId] = useState<string | null>(null)
  const [surpriseId, setSurpriseId] = useState<string | null>(null)
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)

  // Expose for SurpriseMe
  ;(window as unknown as Record<string, unknown>).__wellyHighlight = (placeId: string) => {
    setHighlightedId(placeId)
    setSurpriseId(placeId)
    setTimeout(() => setHighlightedId(null), 3000)
    setTimeout(() => setSurpriseId(null), 3000)

    // Scroll to the card
    requestAnimationFrame(() => {
      const el = document.querySelector(`[data-place-id="${placeId}"]`)
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    })
  }

  if (error) return <ErrorState />

  if (isLoading) {
    return (
      <div className="px-4 py-3 space-y-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
    )
  }

  if (results.length === 0) return <EmptyState />

  const visible = results.slice(0, visibleCount)

  return (
    <div className="px-4 py-3 space-y-3 pb-24">
      {visible.map((place) => (
        <ActivityCard
          key={place.place_id}
          place={place}
          onClick={() => setSelectedPlaceId(place.place_id)}
          highlighted={highlightedId === place.place_id}
          surprisePick={surpriseId === place.place_id}
        />
      ))}

      {visibleCount < results.length && (
        <button
          onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
          className="w-full py-3 text-sm font-medium text-welly-blue hover:bg-welly-blue/5 rounded-xl transition-colors press-scale"
        >
          Load more ({results.length - visibleCount} remaining)
        </button>
      )}
    </div>
  )
}
