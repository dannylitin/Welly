import type { ActivityPlace } from '../../types/places'
import { ACTIVITY_ICONS } from '../../types/places'
import { formatDistance } from '../../utils/distance'
import { InfoTooltip } from '../shared/InfoTooltip'

interface ActivityCardProps {
  place: ActivityPlace
  onClick: () => void
  highlighted?: boolean
  surprisePick?: boolean
}

export function ActivityCard({ place, onClick, highlighted, surprisePick }: ActivityCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      data-place-id={place.place_id}
      className={`w-full text-left bg-white rounded-xl p-4 border transition-all press-scale ${
        highlighted
          ? 'border-welly-blue animate-highlight shadow-md'
          : 'border-welly-gray-200 hover:border-welly-gray-300 hover:shadow-sm'
      }`}
    >
      {/* Surprise badge */}
      {surprisePick && (
        <span className="inline-block mb-1.5 px-2 py-0.5 bg-welly-yellow/20 text-welly-orange text-xs font-semibold rounded-full">
          🎲 Surprise pick
        </span>
      )}

      {/* Header row */}
      <div className="flex items-start justify-between gap-2 mb-1">
        <h3 className="text-base font-semibold text-welly-gray-800 leading-snug line-clamp-1">
          {ACTIVITY_ICONS[place.bucket]} {place.name}
        </h3>
        {place.distance !== undefined && (
          <span className="text-xs text-welly-gray-400 shrink-0 mt-0.5">
            {formatDistance(place.distance)}
          </span>
        )}
      </div>

      {/* Description */}
      <p className="text-sm text-welly-gray-500 mb-2 line-clamp-1">{place.description}</p>

      {/* Badges row */}
      <div className="flex items-center gap-2 flex-wrap">
        {/* Rating */}
        {place.rating && (
          <span className="inline-flex items-center gap-0.5 text-xs font-medium text-welly-orange">
            ⭐ {place.rating.toFixed(1)}
            {place.user_ratings_total && (
              <span className="text-welly-gray-400">({place.user_ratings_total})</span>
            )}
          </span>
        )}

        {/* Open/Closed */}
        {place.open_now !== undefined && (
          <span
            className={`text-xs font-medium ${
              place.open_now ? 'text-welly-green' : 'text-red-400'
            }`}
          >
            {place.open_now ? 'Open now' : 'Closed'}
          </span>
        )}

        {/* Cost */}
        <span className="inline-flex items-center gap-0.5 text-xs text-welly-gray-500">
          {place.costInfo.label}
          {place.costInfo.category === 'free' && place.costInfo.label.includes('likely') && (
            <InfoTooltip text="Marked free based on category. Some venues charge for parking or entry." />
          )}
        </span>

        {/* Environment */}
        <span className="text-xs text-welly-gray-400">
          {place.environment === 'indoor' ? '🏠' : place.environment === 'outdoor' ? '🌳' : '🔄'}
        </span>

        {/* Kid-friendly (breweries) */}
        {place.kidFriendly && (
          <span className="text-xs text-welly-gray-400">
            {place.kidFriendly === 'yes' ? '👶 Kid-friendly' : '👶 Unknown'}
          </span>
        )}
      </div>
    </button>
  )
}
