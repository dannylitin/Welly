import { useEffect, useState, useCallback, type ReactNode } from 'react'

interface BottomSheetProps {
  open: boolean
  onClose: () => void
  children: ReactNode
  maxHeight?: string
}

export function BottomSheet({ open, onClose, children, maxHeight = '85vh' }: BottomSheetProps) {
  const [closing, setClosing] = useState(false)

  const handleClose = useCallback(() => {
    setClosing(true)
    setTimeout(() => {
      setClosing(false)
      onClose()
    }, 250)
  }, [onClose])

  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden'
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  if (!open && !closing) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end">
      {/* Backdrop */}
      <div
        className={`absolute inset-0 bg-black/40 ${closing ? 'animate-fade-out' : 'animate-fade-in'}`}
        onClick={handleClose}
      />
      {/* Sheet */}
      <div
        className={`relative w-full bg-white rounded-t-2xl overflow-hidden ${closing ? 'animate-slide-down' : 'animate-slide-up'}`}
        style={{ maxHeight }}
      >
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full bg-welly-gray-300" />
        </div>
        <div className="overflow-y-auto" style={{ maxHeight: `calc(${maxHeight} - 20px)` }}>
          {children}
        </div>
      </div>
    </div>
  )
}
