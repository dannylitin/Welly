import { useState, useCallback } from 'react'
import type { LatLng } from '../types/places'

interface GeolocationState {
  loading: boolean
  error: string | null
  denied: boolean
}

export function useGeolocation() {
  const [state, setState] = useState<GeolocationState>({
    loading: false,
    error: null,
    denied: false,
  })

  const requestLocation = useCallback((): Promise<{ location: LatLng; label: string } | null> => {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        setState({ loading: false, error: 'Geolocation not supported', denied: true })
        resolve(null)
        return
      }

      setState({ loading: true, error: null, denied: false })

      navigator.geolocation.getCurrentPosition(
        (position) => {
          setState({ loading: false, error: null, denied: false })
          resolve({
            location: {
              lat: position.coords.latitude,
              lng: position.coords.longitude,
            },
            label: 'Current location',
          })
        },
        (err) => {
          const denied = err.code === err.PERMISSION_DENIED
          setState({
            loading: false,
            error: denied
              ? 'Location access denied. Enter a ZIP code instead.'
              : 'Could not determine your location.',
            denied,
          })
          resolve(null)
        },
        { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
      )
    })
  }, [])

  return { ...state, requestLocation }
}
