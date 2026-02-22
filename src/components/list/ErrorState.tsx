import { useAppStore } from '../../stores/appStore'

export function ErrorState() {
  const error = useAppStore((s) => s.error)
  const triggerSearch = useAppStore((s) => s.triggerSearch)

  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
      <span className="text-4xl mb-4">😕</span>
      <h3 className="text-lg font-semibold text-welly-gray-700 mb-2">
        Something went wrong
      </h3>
      <p className="text-sm text-welly-gray-500 mb-6">
        {error || 'An unexpected error occurred.'}
      </p>
      <button
        onClick={triggerSearch}
        className="py-2.5 px-6 rounded-xl bg-welly-blue text-white font-medium press-scale hover:bg-welly-blue/90 transition-colors"
      >
        Try again
      </button>
    </div>
  )
}
