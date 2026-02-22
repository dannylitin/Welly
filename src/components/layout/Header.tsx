import { useAppStore } from '../../stores/appStore'

export function Header() {
  const activeView = useAppStore((s) => s.activeView)
  const setActiveView = useAppStore((s) => s.setActiveView)
  const location = useAppStore((s) => s.location)

  return (
    <header className="bg-white border-b border-welly-gray-200 sticky top-0 z-40">
      <div className="flex items-center justify-between px-4 py-3">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <span className="text-xl">🧭</span>
          <h1 className="text-lg font-bold text-welly-gray-800">Welly</h1>
        </div>

        {/* View toggle (only show when location is set) */}
        {location && (
          <div className="flex bg-welly-gray-100 rounded-lg p-0.5">
            <button
              onClick={() => setActiveView('list')}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors press-scale ${
                activeView === 'list'
                  ? 'bg-white text-welly-gray-800 shadow-sm'
                  : 'text-welly-gray-500'
              }`}
            >
              List
            </button>
            <button
              onClick={() => setActiveView('map')}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors press-scale ${
                activeView === 'map'
                  ? 'bg-white text-welly-gray-800 shadow-sm'
                  : 'text-welly-gray-500'
              }`}
            >
              Map
            </button>
          </div>
        )}
      </div>
    </header>
  )
}
