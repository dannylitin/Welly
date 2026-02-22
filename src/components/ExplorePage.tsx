import { useEffect } from 'react'
import { useParams, useLocation } from 'react-router-dom'
import { Header } from './layout/Header'
import { LocationBar } from './layout/LocationBar'
import { FilterBar } from './filters/FilterBar'
import { ListView } from './list/ListView'
import { SurpriseMe } from './list/SurpriseMe'
import { MapView } from './map/MapView'
import { DetailsSheet } from './details/DetailsSheet'
import { useAppStore } from '../stores/appStore'
import { usePlacesSearch } from '../hooks/usePlacesSearch'
import { parseShareParams } from '../utils/share'

export function ExplorePage() {
  const location = useAppStore((s) => s.location)
  const activeView = useAppStore((s) => s.activeView)
  const setLocation = useAppStore((s) => s.setLocation)
  const setRadius = useAppStore((s) => s.setRadius)
  const setFilters = useAppStore((s) => s.setFilters)
  const setSelectedPlaceId = useAppStore((s) => s.setSelectedPlaceId)
  const triggerSearch = useAppStore((s) => s.triggerSearch)

  // Handle share links
  const params = useParams<{ placeId?: string }>()
  const routeLocation = useLocation()

  useEffect(() => {
    if (params.placeId) {
      const { location: ll, radius, filters } = parseShareParams(routeLocation.search)
      if (ll) {
        setLocation(ll, `${ll.lat.toFixed(4)}, ${ll.lng.toFixed(4)}`)
      }
      setRadius(radius)
      if (filters) setFilters(filters)
      setSelectedPlaceId(params.placeId)
      if (ll) triggerSearch()
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Run search on state changes
  usePlacesSearch()

  return (
    <div className="min-h-dvh bg-welly-gray-50 flex flex-col">
      <Header />
      <LocationBar />

      {location && (
        <>
          {/* Surprise Me + Filters */}
          <div className="px-4 pt-3">
            <SurpriseMe />
          </div>
          <FilterBar />

          {/* View */}
          {activeView === 'list' ? <ListView /> : <MapView />}
        </>
      )}

      {/* Details bottom sheet */}
      <DetailsSheet />
    </div>
  )
}
