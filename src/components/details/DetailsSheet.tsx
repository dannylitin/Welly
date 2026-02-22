import { useState } from 'react'
import { BottomSheet } from '../shared/BottomSheet'
import { DetailsSkeleton } from '../shared/Skeleton'
import { PhotoCarousel } from './PhotoCarousel'
import { useAppStore } from '../../stores/appStore'
import { usePlaceDetails } from '../../hooks/usePlaceDetails'
import { copyToClipboard } from '../../utils/clipboard'
import { buildShareUrl } from '../../utils/share'

export function DetailsSheet() {
  const selectedPlaceId = useAppStore((s) => s.selectedPlaceId)
  const setSelectedPlaceId = useAppStore((s) => s.setSelectedPlaceId)
  const location = useAppStore((s) => s.location)
  const radius = useAppStore((s) => s.radius)
  const filters = useAppStore((s) => s.filters)

  const { data: details, isLoading, error } = usePlaceDetails(selectedPlaceId)
  const [copiedAddress, setCopiedAddress] = useState(false)
  const [copiedLink, setCopiedLink] = useState(false)

  const handleCopyAddress = async () => {
    if (!details?.formatted_address) return
    const ok = await copyToClipboard(details.formatted_address)
    if (ok) {
      setCopiedAddress(true)
      setTimeout(() => setCopiedAddress(false), 1500)
      // Light haptic if available
      try { navigator.vibrate?.(10) } catch { /* noop */ }
    }
  }

  const handleShare = async () => {
    if (!selectedPlaceId) return
    const url = buildShareUrl(selectedPlaceId, location, radius, filters)

    if (navigator.share) {
      try {
        await navigator.share({
          title: details?.name || 'Activity on Welly Explorer',
          text: `Check out ${details?.name || 'this activity'} on Welly Explorer`,
          url,
        })
        return
      } catch {
        // User cancelled or not supported, fall through to copy
      }
    }

    const ok = await copyToClipboard(url)
    if (ok) {
      setCopiedLink(true)
      setTimeout(() => setCopiedLink(false), 1500)
    }
  }

  const openInGoogleMaps = () => {
    if (details?.url) {
      window.open(details.url, '_blank')
    } else if (details?.formatted_address) {
      window.open(
        `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(details.formatted_address)}`,
        '_blank'
      )
    }
  }

  const openInAppleMaps = () => {
    if (details?.formatted_address) {
      window.open(
        `https://maps.apple.com/?q=${encodeURIComponent(details.formatted_address)}`,
        '_blank'
      )
    }
  }

  return (
    <BottomSheet
      open={!!selectedPlaceId}
      onClose={() => setSelectedPlaceId(null)}
      maxHeight="90vh"
    >
      {isLoading ? (
        <DetailsSkeleton />
      ) : error ? (
        <div className="p-6 text-center">
          <span className="text-3xl mb-3 block">😕</span>
          <p className="text-sm text-welly-gray-500">Could not load details. Please try again.</p>
        </div>
      ) : details ? (
        <div className="pb-8">
          {/* Photos */}
          {details.photos && details.photos.length > 0 && (
            <div className="px-4 mb-4">
              <PhotoCarousel photos={details.photos} />
            </div>
          )}

          <div className="px-5">
            {/* Name & Rating */}
            <h2 className="text-xl font-bold text-welly-gray-800 mb-1">{details.name}</h2>
            <div className="flex items-center gap-3 mb-3">
              {details.rating && (
                <span className="text-sm text-welly-orange font-medium">
                  ⭐ {details.rating.toFixed(1)}
                  {details.user_ratings_total && (
                    <span className="text-welly-gray-400 ml-1">
                      ({details.user_ratings_total} reviews)
                    </span>
                  )}
                </span>
              )}
              {details.opening_hours?.open_now !== undefined && (
                <span className={`text-sm font-medium ${details.opening_hours.open_now ? 'text-welly-green' : 'text-red-400'}`}>
                  {details.opening_hours.open_now ? 'Open now' : 'Closed'}
                </span>
              )}
            </div>

            {/* Address */}
            {details.formatted_address && (
              <p className="text-sm text-welly-gray-600 mb-2">
                📍 {details.formatted_address}
              </p>
            )}

            {/* Hours */}
            {details.opening_hours?.weekday_text && (
              <details className="mb-3">
                <summary className="text-sm text-welly-blue font-medium cursor-pointer">
                  🕐 Hours
                </summary>
                <ul className="mt-1 text-xs text-welly-gray-500 space-y-0.5 pl-5">
                  {details.opening_hours.weekday_text.map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ul>
              </details>
            )}

            {/* Phone */}
            {details.formatted_phone_number && (
              <p className="text-sm text-welly-gray-600 mb-2">
                📞 {details.formatted_phone_number}
              </p>
            )}

            {/* Website */}
            {details.website && (
              <p className="text-sm mb-3">
                <a
                  href={details.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-welly-blue hover:underline"
                >
                  🌐 Visit website
                </a>
              </p>
            )}

            {/* Action buttons */}
            <div className="grid grid-cols-3 gap-2 mt-4">
              <ActionButton
                onClick={openInGoogleMaps}
                icon="🗺️"
                label="Google Maps"
              />
              <ActionButton
                onClick={openInAppleMaps}
                icon="🍎"
                label="Apple Maps"
              />
              {details.website && (
                <ActionButton
                  onClick={() => window.open(details.website!, '_blank')}
                  icon="🌐"
                  label="Website"
                />
              )}
              {details.formatted_phone_number && (
                <ActionButton
                  onClick={() => window.open(`tel:${details.formatted_phone_number}`, '_self')}
                  icon="📞"
                  label="Call"
                />
              )}
              <ActionButton
                onClick={handleCopyAddress}
                icon={copiedAddress ? '✓' : '📋'}
                label={copiedAddress ? 'Copied ✓' : 'Copy address'}
                highlight={copiedAddress}
              />
              <ActionButton
                onClick={handleShare}
                icon={copiedLink ? '✓' : '🔗'}
                label={copiedLink ? 'Copied ✓' : 'Share'}
                highlight={copiedLink}
              />
            </div>
          </div>
        </div>
      ) : null}
    </BottomSheet>
  )
}

function ActionButton({
  onClick,
  icon,
  label,
  highlight,
}: {
  onClick: () => void
  icon: string
  label: string
  highlight?: boolean
}) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center gap-1 py-2.5 px-2 rounded-xl text-center transition-all press-scale ${
        highlight
          ? 'bg-welly-green/10 text-welly-green'
          : 'bg-welly-gray-50 text-welly-gray-600 hover:bg-welly-gray-100'
      }`}
    >
      <span className="text-lg">{icon}</span>
      <span className="text-[11px] font-medium leading-tight">{label}</span>
    </button>
  )
}
