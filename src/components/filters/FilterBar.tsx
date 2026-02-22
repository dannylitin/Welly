import { useState, useMemo } from 'react'
import { useAppStore } from '../../stores/appStore'
import { Chip } from '../shared/Chip'
import { FilterSheet } from './FilterSheet'
import type { Filters } from '../../types/places'
import { DEFAULT_FILTERS, ACTIVITY_LABELS } from '../../types/places'

export function FilterBar() {
  const filters = useAppStore((s) => s.filters)
  const setFilters = useAppStore((s) => s.setFilters)
  const triggerSearch = useAppStore((s) => s.triggerSearch)
  const results = useAppStore((s) => s.results)
  const isLoading = useAppStore((s) => s.isLoading)
  const [showSheet, setShowSheet] = useState(false)

  // Quick chips
  const applyQuickFilter = (preset: Partial<Filters>) => {
    setFilters({ ...DEFAULT_FILTERS, ...preset })
    triggerSearch()
  }

  // Active filter chips
  const activeChips = useMemo(() => {
    const chips: { label: string; onRemove: () => void }[] = []

    if (filters.environment !== 'all') {
      chips.push({
        label: `${filters.environment === 'indoor' ? '🏠' : '🌳'} ${filters.environment}`,
        onRemove: () => { setFilters({ ...filters, environment: 'all' }); triggerSearch() },
      })
    }
    if (filters.cost !== 'all') {
      chips.push({
        label: filters.cost === 'free' ? '💚 Free' : '💰 Paid',
        onRemove: () => { setFilters({ ...filters, cost: 'all' }); triggerSearch() },
      })
    }
    if (filters.activityTypes.length > 0 && filters.activityTypes.length < 7) {
      for (const t of filters.activityTypes) {
        chips.push({
          label: ACTIVITY_LABELS[t],
          onRemove: () => {
            setFilters({
              ...filters,
              activityTypes: filters.activityTypes.filter((a) => a !== t),
            })
            triggerSearch()
          },
        })
      }
    }

    return chips
  }, [filters, setFilters, triggerSearch])

  return (
    <>
      <div className="px-4 py-3 bg-white border-b border-welly-gray-100 space-y-2">
        {/* Quick chips row */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          <Chip
            label="Free + Outdoor"
            icon="🌳"
            onClick={() => applyQuickFilter({ environment: 'outdoor', cost: 'free' })}
            active={filters.environment === 'outdoor' && filters.cost === 'free'}
            size="sm"
          />
          <Chip
            label="Indoor now"
            icon="🏠"
            onClick={() => applyQuickFilter({ environment: 'indoor' })}
            active={filters.environment === 'indoor'}
            size="sm"
          />
          <Chip
            label="Top rated"
            icon="⭐"
            onClick={() => applyQuickFilter({})}
            size="sm"
          />
          <button
            onClick={() => setShowSheet(true)}
            className="flex items-center gap-1 px-3 py-1 rounded-full bg-welly-gray-100 text-welly-gray-600 text-xs font-medium shrink-0 press-scale hover:bg-welly-gray-200 transition-colors"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
            </svg>
            Filters
          </button>
        </div>

        {/* Active filter chips */}
        {activeChips.length > 0 && (
          <div className="flex items-center gap-1.5 flex-wrap">
            {activeChips.map((chip) => (
              <span
                key={chip.label}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-welly-blue/10 text-welly-blue text-xs font-medium"
              >
                {chip.label}
                <button
                  onClick={chip.onRemove}
                  className="ml-0.5 hover:text-red-500"
                  aria-label={`Remove ${chip.label} filter`}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}

        {/* Result count */}
        <p className="text-xs text-welly-gray-400">
          {isLoading ? 'Searching...' : `${results.length} activities found`}
        </p>
      </div>

      {/* Filter bottom sheet */}
      <FilterSheet open={showSheet} onClose={() => setShowSheet(false)} />
    </>
  )
}
