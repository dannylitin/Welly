import { useState } from 'react'
import { useAppStore } from '../../stores/appStore'
import { useGeolocation } from '../../hooks/useGeolocation'
import { geocodeZip } from '../../lib/places'
import { RADIUS_OPTIONS } from '../../types/places'
import type { RadiusOption } from '../../types/places'

export function LocationBar() {
  const location = useAppStore((s) => s.location)
  const locationLabel = useAppStore((s) => s.locationLabel)
  const setLocation = useAppStore((s) => s.setLocation)
  const radius = useAppStore((s) => s.radius)
  const setRadius = useAppStore((s) => s.setRadius)
  const triggerSearch = useAppStore((s) => s.triggerSearch)

  const { loading: geoLoading, error: geoError, denied, requestLocation } = useGeolocation()

  const [zipInput, setZipInput] = useState('')
  const [zipError, setZipError] = useState('')
  const [zipLoading, setZipLoading] = useState(false)
  const [showZip, setShowZip] = useState(false)

  const handleGeolocate = async () => {
    const result = await requestLocation()
    if (result) {
      setLocation(result.location, result.label)
      triggerSearch()
      setShowZip(false)
    } else {
      setShowZip(true)
    }
  }

  const handleZipSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const zip = zipInput.trim()
    if (!/^\d{5}$/.test(zip)) {
      setZipError('Enter a 5-digit ZIP code')
      return
    }
    setZipLoading(true)
    setZipError('')
    try {
      const result = await geocodeZip(zip)
      setLocation(result.location, result.label)
      triggerSearch()
    } catch (err) {
      setZipError(err instanceof Error ? err.message : 'ZIP not found')
    } finally {
      setZipLoading(false)
    }
  }

  // Not yet set location
  if (!location) {
    return (
      <div className="px-4 py-4 bg-white border-b border-welly-gray-200">
        {!showZip && !denied ? (
          <div className="text-center space-y-3">
            <p className="text-sm text-welly-gray-600">Where are you looking for activities?</p>
            <button
              onClick={handleGeolocate}
              disabled={geoLoading}
              className="w-full bg-welly-blue text-white font-medium py-2.5 px-4 rounded-xl press-scale hover:bg-welly-blue/90 transition-colors disabled:opacity-50"
            >
              {geoLoading ? 'Finding your location...' : '📍 Use My Location'}
            </button>
            <button
              onClick={() => setShowZip(true)}
              className="text-sm text-welly-blue font-medium"
            >
              Or enter a ZIP code
            </button>
            {geoError && !denied && (
              <p className="text-xs text-red-500">{geoError}</p>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {denied && (
              <p className="text-sm text-welly-gray-500 text-center">
                No worries — just enter your ZIP code to get started.
              </p>
            )}
            <form onSubmit={handleZipSubmit} className="flex gap-2">
              <input
                type="text"
                inputMode="numeric"
                maxLength={5}
                placeholder="ZIP code"
                value={zipInput}
                onChange={(e) => setZipInput(e.target.value.replace(/\D/g, ''))}
                className="flex-1 border border-welly-gray-300 rounded-xl px-4 py-2.5 text-base outline-none focus:border-welly-blue focus:ring-1 focus:ring-welly-blue/30"
                autoFocus
              />
              <button
                type="submit"
                disabled={zipLoading}
                className="bg-welly-blue text-white font-medium px-5 py-2.5 rounded-xl press-scale hover:bg-welly-blue/90 transition-colors disabled:opacity-50"
              >
                {zipLoading ? '...' : 'Go'}
              </button>
            </form>
            {zipError && <p className="text-xs text-red-500">{zipError}</p>}
            {!denied && (
              <button
                onClick={() => { setShowZip(false); handleGeolocate() }}
                className="text-sm text-welly-blue font-medium"
              >
                ← Use my location instead
              </button>
            )}
          </div>
        )}
      </div>
    )
  }

  // Location is set — show compact location + radius
  return (
    <div className="px-4 py-3 bg-white border-b border-welly-gray-200">
      <div className="flex items-center justify-between gap-3">
        {/* Location */}
        <button
          onClick={() => {
            setShowZip(true)
            useAppStore.setState({ location: null, locationLabel: '' })
          }}
          className="flex items-center gap-1.5 text-sm text-welly-gray-700 min-w-0"
        >
          <span className="text-welly-blue">📍</span>
          <span className="truncate font-medium">{locationLabel}</span>
          <span className="text-welly-gray-400 text-xs shrink-0">change</span>
        </button>

        {/* Radius */}
        <div className="flex items-center gap-1 shrink-0">
          {RADIUS_OPTIONS.map((r) => (
            <button
              key={r}
              onClick={() => { setRadius(r as RadiusOption); triggerSearch() }}
              className={`px-2 py-1 rounded-lg text-xs font-medium transition-colors press-scale ${
                radius === r
                  ? 'bg-welly-blue text-white'
                  : 'bg-welly-gray-100 text-welly-gray-500 hover:bg-welly-gray-200'
              }`}
            >
              {r}mi
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
