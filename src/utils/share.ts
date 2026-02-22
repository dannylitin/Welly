import type { Filters, LatLng, RadiusOption } from '../types/places'

/**
 * Encode filters to a compact URL-safe string.
 */
export function encodeFilters(filters: Filters): string {
  return btoa(JSON.stringify(filters))
}

/**
 * Decode filters from URL parameter.
 */
export function decodeFilters(encoded: string): Filters | null {
  try {
    return JSON.parse(atob(encoded))
  } catch {
    return null
  }
}

/**
 * Build a shareable URL for a place.
 */
export function buildShareUrl(
  placeId: string,
  location: LatLng | null,
  radius: RadiusOption,
  filters: Filters
): string {
  const base = `${window.location.origin}/#/place/${placeId}`
  const params = new URLSearchParams()
  if (location) {
    params.set('ll', `${location.lat.toFixed(6)},${location.lng.toFixed(6)}`)
  }
  params.set('r', String(radius))
  params.set('f', encodeFilters(filters))
  return `${base}?${params.toString()}`
}

/**
 * Parse share URL parameters.
 */
export function parseShareParams(search: string): {
  location: LatLng | null
  radius: RadiusOption
  filters: Filters | null
} {
  const params = new URLSearchParams(search)
  let location: LatLng | null = null
  const ll = params.get('ll')
  if (ll) {
    const [lat, lng] = ll.split(',').map(Number)
    if (!isNaN(lat) && !isNaN(lng)) {
      location = { lat, lng }
    }
  }
  const r = Number(params.get('r'))
  const radius = ([5, 10, 20, 50].includes(r) ? r : 10) as RadiusOption
  const f = params.get('f')
  const filters = f ? decodeFilters(f) : null
  return { location, radius, filters }
}
