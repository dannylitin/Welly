import { useEffect, useRef, useState, lazy, Suspense } from 'react'
import { useAppStore } from '../../stores/appStore'
import { loadGoogleMapsApi } from '../../lib/mapsLoader'
import { ACTIVITY_ICONS } from '../../types/places'
import type { ActivityPlace } from '../../types/places'
import { formatDistance } from '../../utils/distance'

// Lazy-loaded internal map component
const MapInner = lazy(() => Promise.resolve({ default: MapInnerComponent }))

function MapInnerComponent() {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<google.maps.Map | null>(null)
  const markersRef = useRef<google.maps.Marker[]>([])
  const location = useAppStore((s) => s.location)
  const results = useAppStore((s) => s.results)
  const setSelectedPlaceId = useAppStore((s) => s.setSelectedPlaceId)
  const [previewPlace, setPreviewPlace] = useState<ActivityPlace | null>(null)
  const [mapReady, setMapReady] = useState(false)

  // Initialize map
  useEffect(() => {
    if (!mapRef.current || !location || mapInstanceRef.current) return

    loadGoogleMapsApi().then(() => {
      if (!mapRef.current) return
      const map = new google.maps.Map(mapRef.current, {
        center: { lat: location.lat, lng: location.lng },
        zoom: 12,
        disableDefaultUI: true,
        zoomControl: true,
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: false,
        styles: [
          { featureType: 'poi', elementType: 'labels', stylers: [{ visibility: 'off' }] },
        ],
      })
      mapInstanceRef.current = map
      setMapReady(true)
    })
  }, [location])

  // Update markers when results change
  useEffect(() => {
    if (!mapReady || !mapInstanceRef.current) return

    // Clear existing markers
    markersRef.current.forEach((m) => m.setMap(null))
    markersRef.current = []

    for (const place of results) {
      const marker = new google.maps.Marker({
        position: { lat: place.location.lat, lng: place.location.lng },
        map: mapInstanceRef.current,
        label: {
          text: ACTIVITY_ICONS[place.bucket],
          fontSize: '18px',
        },
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          scale: 18,
          fillColor: '#ffffff',
          fillOpacity: 1,
          strokeColor: '#4A90D9',
          strokeWeight: 2,
        },
        title: place.name,
      })

      marker.addListener('click', () => {
        setPreviewPlace(place)
      })

      markersRef.current.push(marker)
    }
  }, [results, mapReady, setSelectedPlaceId])

  return (
    <div className="relative h-[calc(100dvh-120px)]">
      <div ref={mapRef} className="w-full h-full" />

      {/* Preview card */}
      {previewPlace && (
        <div className="absolute bottom-4 left-4 right-4 bg-white rounded-xl shadow-xl p-4 animate-slide-up">
          <button
            onClick={() => setPreviewPlace(null)}
            className="absolute top-2 right-3 text-welly-gray-400 text-lg"
            aria-label="Close preview"
          >
            ×
          </button>
          <button
            onClick={() => {
              setSelectedPlaceId(previewPlace.place_id)
              setPreviewPlace(null)
            }}
            className="w-full text-left"
          >
            <h3 className="text-base font-semibold text-welly-gray-800 mb-1 pr-6">
              {ACTIVITY_ICONS[previewPlace.bucket]} {previewPlace.name}
            </h3>
            <div className="flex items-center gap-3 text-sm">
              {previewPlace.rating && (
                <span className="text-welly-orange">⭐ {previewPlace.rating.toFixed(1)}</span>
              )}
              {previewPlace.distance !== undefined && (
                <span className="text-welly-gray-400">{formatDistance(previewPlace.distance)}</span>
              )}
              {previewPlace.open_now !== undefined && (
                <span className={previewPlace.open_now ? 'text-welly-green' : 'text-red-400'}>
                  {previewPlace.open_now ? 'Open' : 'Closed'}
                </span>
              )}
            </div>
            <p className="text-xs text-welly-blue mt-2">Tap for details →</p>
          </button>
        </div>
      )}
    </div>
  )
}

export function MapView() {
  return (
    <Suspense
      fallback={
        <div className="h-[calc(100dvh-120px)] flex items-center justify-center bg-welly-gray-50">
          <div className="text-center">
            <div className="text-3xl mb-2">🗺️</div>
            <p className="text-sm text-welly-gray-400">Loading map...</p>
          </div>
        </div>
      }
    >
      <MapInner />
    </Suspense>
  )
}
