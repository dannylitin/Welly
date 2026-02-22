let loadPromise: Promise<void> | null = null

/**
 * Load Google Maps JavaScript API script exactly once.
 */
export function loadGoogleMapsApi(): Promise<void> {
  if (loadPromise) return loadPromise

  if (typeof google !== 'undefined' && google.maps) {
    loadPromise = Promise.resolve()
    return loadPromise
  }

  loadPromise = new Promise<void>((resolve, reject) => {
    const key = import.meta.env.VITE_GOOGLE_MAPS_API_KEY
    if (!key) {
      reject(new Error('Missing VITE_GOOGLE_MAPS_API_KEY environment variable'))
      loadPromise = null
      return
    }

    const script = document.createElement('script')
    script.src = `https://maps.googleapis.com/maps/api/js?key=${key}&libraries=places`
    script.async = true
    script.defer = true
    script.onload = () => resolve()
    script.onerror = () => {
      loadPromise = null
      reject(new Error('Failed to load Google Maps API'))
    }
    document.head.appendChild(script)
  })

  return loadPromise
}
