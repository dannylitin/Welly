import { useAppStore } from '../../stores/appStore'

export function EmptyState() {
  const setFilters = useAppStore((s) => s.filters)
  const updateFilters = useAppStore((s) => s.setFilters)
  const setRadius = useAppStore((s) => s.setRadius)
  const triggerSearch = useAppStore((s) => s.triggerSearch)

  const suggestions = [
    {
      label: 'Increase radius to 20 miles',
      action: () => { setRadius(20); triggerSearch() },
    },
    {
      label: 'Set environment to Both',
      action: () => { updateFilters({ ...setFilters, environment: 'all' }); triggerSearch() },
    },
    {
      label: 'Set cost to Both',
      action: () => { updateFilters({ ...setFilters, cost: 'all' }); triggerSearch() },
    },
  ]

  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
      <span className="text-4xl mb-4">🔍</span>
      <h3 className="text-lg font-semibold text-welly-gray-700 mb-2">
        No activities found
      </h3>
      <p className="text-sm text-welly-gray-500 mb-6">
        Try adjusting your filters or expanding your search area.
      </p>
      <div className="space-y-2 w-full max-w-xs">
        {suggestions.map((s) => (
          <button
            key={s.label}
            onClick={s.action}
            className="w-full py-2.5 px-4 rounded-xl border border-welly-gray-200 text-sm font-medium text-welly-blue hover:bg-welly-blue/5 press-scale transition-colors"
          >
            {s.label}
          </button>
        ))}
      </div>
    </div>
  )
}
