import { useState, useRef, useEffect } from 'react'

interface PhotoCarouselProps {
  photos: google.maps.places.PlacePhoto[]
}

export function PhotoCarousel({ photos }: PhotoCarouselProps) {
  const [loaded, setLoaded] = useState<Set<number>>(new Set())
  const scrollRef = useRef<HTMLDivElement>(null)
  const [currentIndex, setCurrentIndex] = useState(0)

  const displayPhotos = photos.slice(0, 8)

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    const handleScroll = () => {
      const idx = Math.round(el.scrollLeft / el.clientWidth)
      setCurrentIndex(idx)
    }
    el.addEventListener('scroll', handleScroll, { passive: true })
    return () => el.removeEventListener('scroll', handleScroll)
  }, [])

  if (displayPhotos.length === 0) {
    return (
      <div className="w-full h-48 bg-welly-gray-100 rounded-xl flex items-center justify-center text-welly-gray-400">
        No photos available
      </div>
    )
  }

  return (
    <div className="relative">
      <div
        ref={scrollRef}
        className="flex overflow-x-auto snap-x snap-mandatory rounded-xl no-scrollbar"
        style={{ scrollbarWidth: 'none' }}
      >
        {displayPhotos.map((photo, i) => (
          <div key={i} className="snap-center shrink-0 w-full h-48 relative">
            {!loaded.has(i) && (
              <div className="absolute inset-0 skeleton rounded-xl" />
            )}
            <img
              src={photo.getUrl({ maxWidth: 600, maxHeight: 400 })}
              alt={`Photo ${i + 1}`}
              className="w-full h-48 object-cover rounded-xl"
              loading="lazy"
              onLoad={() => setLoaded((s) => new Set(s).add(i))}
            />
          </div>
        ))}
      </div>
      {/* Dots indicator */}
      {displayPhotos.length > 1 && (
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
          {displayPhotos.map((_, i) => (
            <span
              key={i}
              className={`w-1.5 h-1.5 rounded-full transition-colors ${
                i === currentIndex ? 'bg-white' : 'bg-white/50'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  )
}
