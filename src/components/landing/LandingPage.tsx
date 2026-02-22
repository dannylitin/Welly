import { useNavigate } from 'react-router-dom'

export function LandingPage() {
  const navigate = useNavigate()

  return (
    <div className="min-h-dvh bg-white flex flex-col">
      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 py-12 text-center max-w-lg mx-auto">
        {/* Icon */}
        <div className="text-6xl mb-6" role="img" aria-label="Explorer compass">
          🧒🌳
        </div>

        {/* Headline */}
        <h1 className="text-3xl font-bold text-welly-gray-800 leading-tight mb-4">
          Find the perfect activity for your kids.{' '}
          <span className="text-welly-blue">Right now.</span>
        </h1>

        {/* Subhead */}
        <p className="text-base text-welly-gray-500 leading-relaxed mb-8">
          No more Saturday morning scrambles. Welly Explorer helps you discover
          parks, playgrounds, museums, and kid-friendly spots near you.
        </p>

        {/* Activity preview */}
        <div className="flex flex-wrap justify-center gap-2 mb-10">
          {['🛝 Playgrounds', '🌲 Parks', '🏛️ Museums', '📚 Libraries', '🎪 Indoor Play', '🍕 Restaurants'].map(
            (item) => (
              <span
                key={item}
                className="px-3 py-1.5 bg-welly-gray-50 border border-welly-gray-200 rounded-full text-sm text-welly-gray-600"
              >
                {item}
              </span>
            )
          )}
        </div>

        {/* CTA */}
        <button
          onClick={() => navigate('/explore')}
          className="w-full max-w-xs bg-welly-blue text-white font-semibold py-3.5 px-6 rounded-xl text-lg press-scale hover:bg-welly-blue/90 transition-colors shadow-lg shadow-welly-blue/20"
        >
          Find Activities Near Me
        </button>

        <p className="text-xs text-welly-gray-400 mt-4">
          Free to use. No signup required.
        </p>
      </main>

      {/* Footer */}
      <footer className="py-6 text-center">
        <p className="text-xs text-welly-gray-400">
          🧭 Made with care by <span className="font-medium text-welly-gray-500">Welly</span>
        </p>
      </footer>
    </div>
  )
}
