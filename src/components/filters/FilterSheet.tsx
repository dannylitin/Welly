import { useState, useEffect } from 'react'
import { BottomSheet } from '../shared/BottomSheet'
import { Chip } from '../shared/Chip'
import { useAppStore } from '../../stores/appStore'
import type { ActivityBucket, AgeRange, Environment, Filters, TimeOfDay } from '../../types/places'
import { ACTIVITY_LABELS, ACTIVITY_ICONS, AGE_RANGE_LABELS } from '../../types/places'

interface FilterSheetProps {
  open: boolean
  onClose: () => void
}

const ALL_BUCKETS: ActivityBucket[] = [
  'playgrounds', 'parks_hikes', 'museums', 'libraries', 'indoor_play', 'restaurants', 'breweries',
]
const ALL_AGES: AgeRange[] = ['0-2', '3-5', '6-8', '9-12+']
const TIME_OPTIONS: { value: TimeOfDay | 'all'; label: string }[] = [
  { value: 'all', label: 'Any time' },
  { value: 'morning', label: 'Morning' },
  { value: 'afternoon', label: 'Afternoon' },
  { value: 'all-day', label: 'All day' },
]

export function FilterSheet({ open, onClose }: FilterSheetProps) {
  const currentFilters = useAppStore((s) => s.filters)
  const setFilters = useAppStore((s) => s.setFilters)
  const triggerSearch = useAppStore((s) => s.triggerSearch)
  const resetFilters = useAppStore((s) => s.resetFilters)

  const [draft, setDraft] = useState<Filters>(currentFilters)

  useEffect(() => {
    if (open) setDraft(currentFilters)
  }, [open, currentFilters])

  const toggleBucket = (bucket: ActivityBucket) => {
    setDraft((d) => ({
      ...d,
      activityTypes: d.activityTypes.includes(bucket)
        ? d.activityTypes.filter((b) => b !== bucket)
        : [...d.activityTypes, bucket],
    }))
  }

  const toggleAge = (age: AgeRange) => {
    setDraft((d) => ({
      ...d,
      ageRanges: d.ageRanges.includes(age)
        ? d.ageRanges.filter((a) => a !== age)
        : [...d.ageRanges, age],
    }))
  }

  const handleApply = () => {
    setFilters(draft)
    triggerSearch()
    onClose()
  }

  const handleClear = () => {
    resetFilters()
    triggerSearch()
    onClose()
  }

  return (
    <BottomSheet open={open} onClose={onClose} maxHeight="80vh">
      <div className="px-5 pb-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-welly-gray-800">Filters</h2>
          <button
            onClick={handleClear}
            className="text-sm text-welly-blue font-medium"
          >
            Clear all
          </button>
        </div>

        {/* Environment */}
        <div className="mb-5">
          <p className="text-sm font-semibold text-welly-gray-700 mb-2">Environment</p>
          <div className="flex gap-2">
            {(['all', 'indoor', 'outdoor', 'both'] as const).map((env) => (
              <Chip
                key={env}
                label={env === 'all' ? 'Any' : env === 'both' ? 'Both' : env === 'indoor' ? 'Indoor' : 'Outdoor'}
                icon={env === 'indoor' ? '🏠' : env === 'outdoor' ? '🌳' : env === 'both' ? '🔄' : undefined}
                active={draft.environment === env}
                onClick={() => setDraft({ ...draft, environment: env as Environment | 'all' })}
                variant="filter"
              />
            ))}
          </div>
        </div>

        {/* Cost */}
        <div className="mb-5">
          <p className="text-sm font-semibold text-welly-gray-700 mb-2">Cost</p>
          <div className="flex gap-2">
            {(['all', 'free', 'paid'] as const).map((cost) => (
              <Chip
                key={cost}
                label={cost === 'all' ? 'Any' : cost === 'free' ? 'Free' : 'Paid'}
                icon={cost === 'free' ? '💚' : cost === 'paid' ? '💰' : undefined}
                active={draft.cost === cost}
                onClick={() => setDraft({ ...draft, cost })}
                variant="filter"
              />
            ))}
          </div>
        </div>

        {/* Activity Types */}
        <div className="mb-5">
          <p className="text-sm font-semibold text-welly-gray-700 mb-2">Activity type</p>
          <div className="flex flex-wrap gap-2">
            {ALL_BUCKETS.map((bucket) => (
              <Chip
                key={bucket}
                label={ACTIVITY_LABELS[bucket]}
                icon={ACTIVITY_ICONS[bucket]}
                active={draft.activityTypes.includes(bucket)}
                onClick={() => toggleBucket(bucket)}
                variant="filter"
              />
            ))}
          </div>
        </div>

        {/* Age Ranges */}
        <div className="mb-5">
          <p className="text-sm font-semibold text-welly-gray-700 mb-2">Age range</p>
          <div className="flex gap-2">
            {ALL_AGES.map((age) => (
              <Chip
                key={age}
                label={AGE_RANGE_LABELS[age]}
                active={draft.ageRanges.includes(age)}
                onClick={() => toggleAge(age)}
                variant="filter"
              />
            ))}
          </div>
        </div>

        {/* Time of day */}
        <div className="mb-6">
          <p className="text-sm font-semibold text-welly-gray-700 mb-2">Time of day</p>
          <div className="flex gap-2">
            {TIME_OPTIONS.map((t) => (
              <Chip
                key={t.value}
                label={t.label}
                active={draft.timeOfDay === t.value}
                onClick={() => setDraft({ ...draft, timeOfDay: t.value })}
                variant="filter"
              />
            ))}
          </div>
        </div>

        {/* Actions */}
        <button
          onClick={handleApply}
          className="w-full bg-welly-blue text-white font-semibold py-3 rounded-xl press-scale hover:bg-welly-blue/90 transition-colors"
        >
          Apply Filters
        </button>
      </div>
    </BottomSheet>
  )
}
