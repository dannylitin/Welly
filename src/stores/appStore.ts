import { create } from 'zustand'
import type {
  ActivityPlace,
  Filters,
  LatLng,
  RadiusOption,
} from '../types/places'
import { DEFAULT_FILTERS } from '../types/places'

interface AppState {
  // Location
  location: LatLng | null
  locationLabel: string
  setLocation: (loc: LatLng, label: string) => void

  // Radius
  radius: RadiusOption
  setRadius: (r: RadiusOption) => void

  // Filters
  filters: Filters
  setFilters: (f: Filters) => void
  resetFilters: () => void

  // Results
  results: ActivityPlace[]
  setResults: (r: ActivityPlace[]) => void
  isLoading: boolean
  setIsLoading: (l: boolean) => void
  error: string | null
  setError: (e: string | null) => void

  // View
  activeView: 'list' | 'map'
  setActiveView: (v: 'list' | 'map') => void

  // Details
  selectedPlaceId: string | null
  setSelectedPlaceId: (id: string | null) => void

  // Surprise Me
  lastSurpriseIds: string[]
  addSurpriseId: (id: string) => void

  // Search trigger
  searchTrigger: number
  triggerSearch: () => void
}

export const useAppStore = create<AppState>((set) => ({
  location: null,
  locationLabel: '',
  setLocation: (loc, label) => set({ location: loc, locationLabel: label }),

  radius: 10,
  setRadius: (r) => set({ radius: r }),

  filters: { ...DEFAULT_FILTERS },
  setFilters: (f) => set({ filters: f }),
  resetFilters: () => set({ filters: { ...DEFAULT_FILTERS } }),

  results: [],
  setResults: (r) => set({ results: r }),
  isLoading: false,
  setIsLoading: (l) => set({ isLoading: l }),
  error: null,
  setError: (e) => set({ error: e }),

  activeView: 'list',
  setActiveView: (v) => set({ activeView: v }),

  selectedPlaceId: null,
  setSelectedPlaceId: (id) => set({ selectedPlaceId: id }),

  lastSurpriseIds: [],
  addSurpriseId: (id) =>
    set((state) => ({
      lastSurpriseIds: [...state.lastSurpriseIds.slice(-2), id],
    })),

  searchTrigger: 0,
  triggerSearch: () =>
    set((state) => ({ searchTrigger: state.searchTrigger + 1 })),
}))
