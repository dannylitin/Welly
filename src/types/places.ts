export type ActivityBucket =
  | 'playgrounds'
  | 'parks_hikes'
  | 'museums'
  | 'libraries'
  | 'indoor_play'
  | 'restaurants'
  | 'breweries'

export type Environment = 'indoor' | 'outdoor' | 'both'
export type CostCategory = 'free' | 'paid' | 'unknown'
export type AgeRange = '0-2' | '3-5' | '6-8' | '9-12+'
export type TimeOfDay = 'morning' | 'afternoon' | 'all-day'

export interface LatLng {
  lat: number
  lng: number
}

export interface Filters {
  environment: Environment | 'all'
  cost: 'free' | 'paid' | 'all'
  ageRanges: AgeRange[]
  activityTypes: ActivityBucket[]
  timeOfDay: TimeOfDay | 'all'
}

export interface CostInfo {
  label: string
  category: CostCategory
  priceLevel?: number
}

export interface ActivityPlace {
  place_id: string
  name: string
  location: LatLng
  rating?: number
  user_ratings_total?: number
  open_now?: boolean
  types: string[]
  vicinity?: string
  price_level?: number
  photos?: google.maps.places.PlacePhoto[]
  bucket: ActivityBucket
  environment: Environment
  costInfo: CostInfo
  distance?: number // miles
  description: string
  kidFriendly?: 'yes' | 'unknown'
}

export interface PlaceDetails {
  place_id: string
  name: string
  formatted_address?: string
  formatted_phone_number?: string
  website?: string
  url?: string // Google Maps URL
  rating?: number
  user_ratings_total?: number
  opening_hours?: {
    weekday_text?: string[]
    open_now?: boolean
  }
  photos?: google.maps.places.PlacePhoto[]
  reviews?: google.maps.places.PlaceReview[]
  types: string[]
  price_level?: number
}

export const DEFAULT_FILTERS: Filters = {
  environment: 'all',
  cost: 'all',
  ageRanges: [],
  activityTypes: ['playgrounds', 'parks_hikes', 'museums', 'libraries', 'indoor_play', 'restaurants', 'breweries'],
  timeOfDay: 'all',
}

export const ACTIVITY_LABELS: Record<ActivityBucket, string> = {
  playgrounds: 'Playgrounds',
  parks_hikes: 'Parks & Hikes',
  museums: 'Museums',
  libraries: 'Libraries',
  indoor_play: 'Indoor Play',
  restaurants: 'Restaurants',
  breweries: 'Breweries',
}

export const ACTIVITY_ICONS: Record<ActivityBucket, string> = {
  playgrounds: '🛝',
  parks_hikes: '🌲',
  museums: '🏛️',
  libraries: '📚',
  indoor_play: '🎪',
  restaurants: '🍕',
  breweries: '🍺',
}

export const AGE_RANGE_LABELS: Record<AgeRange, string> = {
  '0-2': '0–2 yrs',
  '3-5': '3–5 yrs',
  '6-8': '6–8 yrs',
  '9-12+': '9–12+ yrs',
}

export const RADIUS_OPTIONS = [5, 10, 20, 50] as const
export type RadiusOption = (typeof RADIUS_OPTIONS)[number]
