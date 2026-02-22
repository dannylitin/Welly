import type { ActivityBucket, ActivityPlace, LatLng } from '../types/places'
import { deriveCostInfo } from '../utils/cost'
import { dedupeByPlaceId } from '../utils/dedupe'
import { generateDescription, checkKidFriendly } from '../utils/descriptions'
import { haversineDistance } from '../utils/distance'
import { inferEnvironment } from '../utils/environment'
import { scorePlaceForRanking } from '../utils/scoring'
import { milesToMeters } from '../utils/distance'
import { loadGoogleMapsApi } from './mapsLoader'

interface QueryDef {
  type?: string
  keyword?: string
}

const BUCKET_QUERIES: Record<ActivityBucket, QueryDef[]> = {
  parks_hikes: [
    { type: 'park' },
    { type: 'park', keyword: 'trail' },
    { type: 'park', keyword: 'hiking' },
  ],
  playgrounds: [{ type: 'park', keyword: 'playground' }],
  museums: [{ type: 'museum' }],
  libraries: [{ type: 'library' }],
  indoor_play: [
    { keyword: 'indoor playground' },
    { keyword: 'play space' },
    { keyword: 'kids play' },
  ],
  restaurants: [
    { type: 'restaurant', keyword: 'playground' },
    { type: 'restaurant', keyword: 'kids' },
  ],
  breweries: [{ keyword: 'brewery' }],
}

// In-memory cache
const searchCache = new Map<string, ActivityPlace[]>()

function cacheKey(location: LatLng, radius: number, buckets: ActivityBucket[]): string {
  return `${location.lat.toFixed(4)},${location.lng.toFixed(4)}_${radius}_${buckets.sort().join(',')}`
}

// Session storage cache (last 5 searches)
function saveToSession(key: string, data: ActivityPlace[]) {
  try {
    const cached = JSON.parse(sessionStorage.getItem('welly_cache') || '{}') as Record<string, unknown>
    const keys = JSON.parse(sessionStorage.getItem('welly_cache_keys') || '[]') as string[]

    cached[key] = data
    if (!keys.includes(key)) keys.push(key)

    // Keep only last 5
    while (keys.length > 5) {
      const old = keys.shift()!
      delete cached[old]
    }

    sessionStorage.setItem('welly_cache', JSON.stringify(cached))
    sessionStorage.setItem('welly_cache_keys', JSON.stringify(keys))
  } catch {
    // SessionStorage might be full or unavailable
  }
}

function loadFromSession(key: string): ActivityPlace[] | null {
  try {
    const cached = JSON.parse(sessionStorage.getItem('welly_cache') || '{}') as Record<string, ActivityPlace[]>
    return cached[key] ?? null
  } catch {
    return null
  }
}

function nearbySearch(
  service: google.maps.places.PlacesService,
  request: google.maps.places.PlaceSearchRequest
): Promise<google.maps.places.PlaceResult[]> {
  return new Promise((resolve, reject) => {
    service.nearbySearch(request, (results, status) => {
      if (status === google.maps.places.PlacesServiceStatus.OK && results) {
        resolve(results)
      } else if (status === google.maps.places.PlacesServiceStatus.ZERO_RESULTS) {
        resolve([])
      } else {
        reject(new Error(`Places API error: ${status}`))
      }
    })
  })
}

function mapResultToPlace(
  result: google.maps.places.PlaceResult,
  bucket: ActivityBucket,
  userLocation: LatLng
): ActivityPlace | null {
  if (!result.place_id || !result.geometry?.location) return null

  const location: LatLng = {
    lat: result.geometry.location.lat(),
    lng: result.geometry.location.lng(),
  }

  const types = result.types || []
  const name = result.name || 'Unknown'

  const environment = inferEnvironment(types, name, bucket)
  const costInfo = deriveCostInfo(types, bucket, result.price_level)
  const description = generateDescription(bucket, types, name)
  const distance = haversineDistance(userLocation, location)

  const place: ActivityPlace = {
    place_id: result.place_id,
    name,
    location,
    rating: result.rating,
    user_ratings_total: result.user_ratings_total,
    open_now: result.opening_hours?.isOpen?.() ?? undefined,
    types,
    vicinity: result.vicinity,
    price_level: result.price_level,
    photos: result.photos,
    bucket,
    environment,
    costInfo,
    distance,
    description,
  }

  if (bucket === 'breweries') {
    place.kidFriendly = checkKidFriendly(name, types)
  }

  return place
}

/**
 * Search for activities across selected buckets.
 */
export async function searchActivities(
  location: LatLng,
  radiusMiles: number,
  buckets: ActivityBucket[]
): Promise<ActivityPlace[]> {
  const key = cacheKey(location, radiusMiles, buckets)

  // Check in-memory cache
  if (searchCache.has(key)) {
    return searchCache.get(key)!
  }

  // Check session cache
  const sessionData = loadFromSession(key)
  if (sessionData) {
    searchCache.set(key, sessionData)
    return sessionData
  }

  await loadGoogleMapsApi()

  const mapDiv = document.createElement('div')
  const service = new google.maps.places.PlacesService(mapDiv)
  const radiusMeters = milesToMeters(radiusMiles)
  const center = new google.maps.LatLng(location.lat, location.lng)

  const allPlaces: ActivityPlace[] = []

  // Run queries for each selected bucket
  for (const bucket of buckets) {
    const queries = BUCKET_QUERIES[bucket]
    const bucketResults: google.maps.places.PlaceResult[] = []

    // Run queries for this bucket in parallel
    const queryPromises = queries.map((q) => {
      const request: google.maps.places.PlaceSearchRequest = {
        location: center,
        radius: radiusMeters,
      }
      if (q.type) request.type = q.type
      if (q.keyword) request.keyword = q.keyword
      return nearbySearch(service, request).catch(() => [] as google.maps.places.PlaceResult[])
    })

    const results = await Promise.all(queryPromises)
    for (const r of results) {
      bucketResults.push(...r)
    }

    // Map to ActivityPlace
    for (const result of bucketResults) {
      const place = mapResultToPlace(result, bucket, location)
      if (place) allPlaces.push(place)
    }
  }

  // Dedupe and rank
  let deduped = dedupeByPlaceId(allPlaces)

  // Sort by score descending
  deduped.sort((a, b) => scorePlaceForRanking(b) - scorePlaceForRanking(a))

  // Limit to top 60
  deduped = deduped.slice(0, 60)

  // Cache results
  searchCache.set(key, deduped)
  saveToSession(key, deduped)

  return deduped
}

/**
 * Fetch detailed place info by place_id.
 */
export async function fetchPlaceDetails(
  placeId: string
): Promise<google.maps.places.PlaceResult> {
  await loadGoogleMapsApi()

  const mapDiv = document.createElement('div')
  const service = new google.maps.places.PlacesService(mapDiv)

  return new Promise((resolve, reject) => {
    service.getDetails(
      {
        placeId,
        fields: [
          'place_id',
          'name',
          'formatted_address',
          'formatted_phone_number',
          'website',
          'url',
          'rating',
          'user_ratings_total',
          'opening_hours',
          'photos',
          'reviews',
          'types',
          'price_level',
        ],
      },
      (result, status) => {
        if (
          status === google.maps.places.PlacesServiceStatus.OK &&
          result
        ) {
          resolve(result)
        } else {
          reject(new Error(`Place Details error: ${status}`))
        }
      }
    )
  })
}

/**
 * Geocode a ZIP code to lat/lng.
 */
export async function geocodeZip(
  zip: string
): Promise<{ location: LatLng; label: string }> {
  await loadGoogleMapsApi()

  return new Promise((resolve, reject) => {
    const geocoder = new google.maps.Geocoder()
    geocoder.geocode({ address: zip }, (results, status) => {
      if (status === google.maps.GeocoderStatus.OK && results?.[0]) {
        const loc = results[0].geometry.location
        resolve({
          location: { lat: loc.lat(), lng: loc.lng() },
          label: results[0].formatted_address || zip,
        })
      } else {
        reject(new Error('Could not find that ZIP code. Please try again.'))
      }
    })
  })
}
