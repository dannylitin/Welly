import { useAppStore } from '../../stores/appStore'
import { scorePlaceForSurprise } from '../../utils/scoring'

export function SurpriseMe() {
  const results = useAppStore((s) => s.results)
  const lastSurpriseIds = useAppStore((s) => s.lastSurpriseIds)
  const addSurpriseId = useAppStore((s) => s.addSurpriseId)

  const handleSurprise = () => {
    if (results.length === 0) return

    // Filter out last 3 picks
    const candidates = results.filter((p) => !lastSurpriseIds.includes(p.place_id))
    const pool = candidates.length > 0 ? candidates : results

    // Score and pick the best
    const scored = pool
      .map((p) => ({ place: p, score: scorePlaceForSurprise(p) }))
      .sort((a, b) => b.score - a.score)

    // Pick from top 5 randomly for variety
    const top = scored.slice(0, Math.min(5, scored.length))
    const pick = top[Math.floor(Math.random() * top.length)]

    addSurpriseId(pick.place.place_id)

    // Trigger highlight via global
    const highlightFn = (window as unknown as Record<string, unknown>).__wellyHighlight
    if (typeof highlightFn === 'function') {
      (highlightFn as (id: string) => void)(pick.place.place_id)
    }

    // Light haptic
    try { navigator.vibrate?.(15) } catch { /* noop */ }
  }

  if (results.length === 0) return null

  return (
    <button
      onClick={handleSurprise}
      className="w-full bg-gradient-to-r from-welly-orange to-welly-yellow text-white font-semibold py-3 rounded-xl press-scale shadow-sm hover:shadow-md transition-all"
    >
      🎲 Surprise Me
    </button>
  )
}
